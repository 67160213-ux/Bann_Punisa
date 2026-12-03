import { NextRequest, NextResponse } from "next/server";
import { BookingStatus, BookingType, InvoiceStatus, RoleCode, RoomStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ADMIN_ROLES, requireApiAuth, writeAuditLog } from "@/lib/rbac";
import { bookingCreateSchema } from "@/validations";
import { ACTIVE_BOOKING_STATUSES, calculateBookingPrice } from "@/services/booking.service";
import { generateCode } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") as BookingStatus | null;

  const isStaff = ADMIN_ROLES.includes(auth.session.role);
  if (!isStaff && !auth.session.customerId) {
    return NextResponse.json({ bookings: [] });
  }

  const bookings = await prisma.booking.findMany({
    where: {
      deletedAt: null,
      ...(isStaff ? {} : { customerId: auth.session.customerId! }),
      ...(status ? { status } : {}),
    },
    include: {
      property: { select: { id: true, nameTh: true, slug: true } },
      roomType: { select: { id: true, name: true, category: true } },
      room: { select: { id: true, roomNumber: true } },
      payments: { orderBy: { createdAt: "desc" } },
      invoices: { orderBy: { createdAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ bookings });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bookingCreateSchema.safeParse({
      ...body,
      guestsCount: Number(body.guestsCount || 1),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "ข้อมูลการจองไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const checkInDate = new Date(data.checkInDate);
    const checkOutDate = new Date(data.checkOutDate);

    if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime()) || checkOutDate <= checkInDate) {
      return NextResponse.json({ error: "วันที่เข้าพักและวันที่ออกไม่ถูกต้อง" }, { status: 400 });
    }

    const session = await getSession();
    const roomType = await prisma.roomType.findUnique({
      where: { id: data.roomTypeId },
    });
    if (!roomType || roomType.propertyId !== data.propertyId) {
      return NextResponse.json({ error: "ไม่พบประเภทห้องที่เลือก" }, { status: 404 });
    }

    if (data.guestsCount > roomType.maxGuests) {
      return NextResponse.json(
        { error: `ประเภทห้องนี้รองรับผู้เข้าพักสูงสุด ${roomType.maxGuests} ท่าน` },
        { status: 400 }
      );
    }

    const pricing = calculateBookingPrice({
      bookingType: data.bookingType as BookingType,
      checkInDate,
      checkOutDate,
      dailyPrice: roomType.dailyPrice,
      monthlyPrice: roomType.monthlyPrice,
      depositAmount: roomType.depositAmount,
    });

    // Atomic Database Transaction to prevent double booking / overlapping dates
    const result = await prisma.$transaction(async (tx) => {
      let targetRoomId = data.roomId;

      if (targetRoomId) {
        const room = await tx.room.findFirst({
          where: {
            id: targetRoomId,
            roomTypeId: data.roomTypeId,
            deletedAt: null,
            status: { notIn: [RoomStatus.MAINTENANCE, RoomStatus.UNAVAILABLE] },
          },
        });
        if (!room) {
          throw new Error("ROOM_NOT_AVAILABLE");
        }
        const overlapping = await tx.booking.findFirst({
          where: {
            roomId: targetRoomId,
            deletedAt: null,
            status: { in: ACTIVE_BOOKING_STATUSES },
            checkInDate: { lt: checkOutDate },
            checkOutDate: { gt: checkInDate },
          },
        });
        if (overlapping) {
          throw new Error("DATE_CONFLICT");
        }
      } else {
        const candidateRooms = await tx.room.findMany({
          where: {
            propertyId: data.propertyId,
            roomTypeId: data.roomTypeId,
            deletedAt: null,
            status: { notIn: [RoomStatus.MAINTENANCE, RoomStatus.UNAVAILABLE] },
          },
          include: {
            bookings: {
              where: {
                deletedAt: null,
                status: { in: ACTIVE_BOOKING_STATUSES },
                checkInDate: { lt: checkOutDate },
                checkOutDate: { gt: checkInDate },
              },
              select: { id: true },
            },
          },
          orderBy: { roomNumber: "asc" },
        });

        const freeRoom = candidateRooms.find((r) => r.bookings.length === 0);
        if (!freeRoom) {
          throw new Error("NO_ROOMS_LEFT");
        }
        targetRoomId = freeRoom.id;
      }

      const bookingNumber = generateCode("BK");
      const booking = await tx.booking.create({
        data: {
          bookingNumber,
          propertyId: data.propertyId,
          roomTypeId: data.roomTypeId,
          roomId: targetRoomId,
          customerId: session?.customerId ?? null,
          bookingType: data.bookingType as BookingType,
          status: BookingStatus.AWAITING_PAYMENT,
          checkInDate,
          checkOutDate,
          guestsCount: data.guestsCount,
          guestName: data.guestName,
          guestEmail: data.guestEmail,
          guestPhone: data.guestPhone,
          guestLineId: data.guestLineId || null,
          specialRequest: data.specialRequest || null,
          baseAmount: pricing.baseAmount,
          depositAmount: pricing.depositAmount,
          totalAmount: pricing.totalAmount,
          guests: {
            create: {
              fullName: data.guestName,
              phone: data.guestPhone,
              isPrimary: true,
            },
          },
        },
        include: {
          property: { select: { nameTh: true } },
          room: { select: { roomNumber: true } },
          roomType: { select: { name: true } },
        },
      });

      // Create initial invoice
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber: generateCode("INV"),
          bookingId: booking.id,
          dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
          subtotal: pricing.totalAmount,
          totalAmount: pricing.totalAmount,
          status: InvoiceStatus.ISSUED,
          items: {
            create: [
              {
                description: `ค่าห้องพัก ${booking.roomType.name} (${pricing.units} ${pricing.unitLabel})`,
                quantity: 1,
                unitPrice: pricing.baseAmount,
                totalPrice: pricing.baseAmount,
                itemType: "RENT",
              },
              ...(pricing.depositAmount > 0
                ? [
                    {
                      description: "ค่ามัดจำ / เงินประกันห้องพัก",
                      quantity: 1,
                      unitPrice: pricing.depositAmount,
                      totalPrice: pricing.depositAmount,
                      itemType: "DEPOSIT",
                    },
                  ]
                : []),
            ],
          },
        },
      });

      // Notify customer if logged in
      if (session?.userId) {
        await tx.notification.create({
          data: {
            userId: session.userId,
            title: "สร้างรายการจองสำเร็จ",
            message: `หมายเลขการจอง ${bookingNumber} (${booking.property.nameTh} ห้อง ${booking.room.roomNumber}) กรุณาชำระเงินเพื่อยืนยันสิทธิ์`,
            type: "BOOKING",
            link: "/customer/bookings",
          },
        });
      }

      // Notify admins
      const admins = await tx.user.findMany({
        where: { role: { code: { in: [RoleCode.SUPER_ADMIN, RoleCode.ADMIN, RoleCode.STAFF] } } },
        select: { id: true },
      });
      if (admins.length > 0) {
        await tx.notification.createMany({
          data: admins.map((a) => ({
            userId: a.id,
            title: "มีการจองห้องพักใหม่",
            message: `${bookingNumber} โดย ${data.guestName} (${booking.property.nameTh})`,
            type: "BOOKING",
            link: "/admin/bookings",
          })),
        });
      }

      return { booking, invoice };
    });

    await writeAuditLog({
      userId: session?.userId ?? null,
      action: "CREATE_BOOKING",
      entity: "bookings",
      entityId: result.booking.id,
      details: result.booking.bookingNumber,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "DATE_CONFLICT" || msg === "NO_ROOMS_LEFT" || msg === "ROOM_NOT_AVAILABLE") {
      return NextResponse.json(
        { error: "ขออภัย ห้องพักไม่ว่างในช่วงวันที่ท่านเลือก กรุณาเลือกวันอื่นหรือประเภทห้องอื่น" },
        { status: 409 }
      );
    }
    console.error("POST /api/bookings error:", err);
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการสร้างรายการจอง" }, { status: 500 });
  }
}
