import { NextRequest, NextResponse } from "next/server";
import { BookingStatus, RoomStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ADMIN_ROLES, requireApiAuth, writeAuditLog } from "@/lib/rbac";
import { generateCode } from "@/lib/utils";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await req.json();
  const nextStatus = body.status as BookingStatus;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { customer: true },
  });

  if (!booking) {
    return NextResponse.json({ error: "ไม่พบรายการจอง" }, { status: 404 });
  }

  const isStaff = ADMIN_ROLES.includes(auth.session.role);
  if (!isStaff) {
    if (booking.customerId !== auth.session.customerId || nextStatus !== BookingStatus.CANCELLED) {
      return NextResponse.json({ error: "คุณไม่มีสิทธิ์แก้ไขสถานะการจองนี้" }, { status: 403 });
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    const b = await tx.booking.update({
      where: { id },
      data: {
        status: nextStatus,
        ...(body.cancelReason ? { cancelReason: String(body.cancelReason) } : {}),
      },
    });

    if (nextStatus === BookingStatus.CONFIRMED) {
      await tx.room.update({
        where: { id: booking.roomId },
        data: { status: RoomStatus.RESERVED },
      });
    } else if (nextStatus === BookingStatus.CHECKED_IN) {
      await tx.room.update({
        where: { id: booking.roomId },
        data: { status: RoomStatus.OCCUPIED },
      });
      if (booking.customerId) {
        const existingTenant = await tx.tenant.findFirst({
          where: { customerId: booking.customerId, roomId: booking.roomId, isActive: true },
        });
        if (!existingTenant) {
          await tx.tenant.create({
            data: {
              customerId: booking.customerId,
              roomId: booking.roomId,
              contractNumber: generateCode("CT"),
              startDate: booking.checkInDate,
              endDate: booking.checkOutDate,
              monthlyRent: booking.baseAmount,
              depositPaid: booking.depositAmount,
            },
          });
        }
      }
    } else if (
      nextStatus === BookingStatus.CHECKED_OUT ||
      nextStatus === BookingStatus.CANCELLED ||
      nextStatus === BookingStatus.REJECTED
    ) {
      await tx.room.update({
        where: { id: booking.roomId },
        data: { status: RoomStatus.AVAILABLE },
      });
    }

    if (booking.customer?.userId) {
      await tx.notification.create({
        data: {
          userId: booking.customer.userId,
          title: `อัปเดตสถานะการจอง ${booking.bookingNumber}`,
          message: `สถานะการจองของคุณเปลี่ยนเป็น ${nextStatus}`,
          type: "BOOKING",
          link: "/customer/bookings",
        },
      });
    }

    return b;
  });

  await writeAuditLog({
    userId: auth.session.userId,
    action: "UPDATE_BOOKING_STATUS",
    entity: "bookings",
    entityId: id,
    details: `Status -> ${nextStatus}`,
  });

  return NextResponse.json({ booking: updated });
}
