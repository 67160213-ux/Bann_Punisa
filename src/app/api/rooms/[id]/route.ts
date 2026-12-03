import { NextRequest, NextResponse } from "next/server";
import { RoomStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PROPERTY_ADMIN_ROLES, requireApiAuth, writeAuditLog } from "@/lib/rbac";
import { ACTIVE_BOOKING_STATUSES } from "@/services/booking.service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const room = await prisma.room.findFirst({
    where: { id, deletedAt: null },
    include: {
      property: true,
      building: true,
      floor: true,
      roomType: true,
      images: true,
      facilities: { include: { facility: true } },
    },
  });

  if (!room) {
    return NextResponse.json({ error: "ไม่พบห้องพัก" }, { status: 404 });
  }

  return NextResponse.json({ room });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(PROPERTY_ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await req.json();

  // Guard: do not allow marking room UNAVAILABLE or MAINTENANCE if there are active confirmed/checked-in bookings
  if (
    body.status &&
    (body.status === RoomStatus.MAINTENANCE || body.status === RoomStatus.UNAVAILABLE)
  ) {
    const activeBooking = await prisma.booking.findFirst({
      where: {
        roomId: id,
        deletedAt: null,
        status: { in: ACTIVE_BOOKING_STATUSES },
        checkOutDate: { gte: new Date() },
      },
    });
    if (activeBooking) {
      return NextResponse.json(
        {
          error: `ไม่สามารถเปลี่ยนสถานะห้องได้ เนื่องจากมีการจองที่ยังมีผลอยู่ (${activeBooking.bookingNumber})`,
        },
        { status: 409 }
      );
    }
  }

  const room = await prisma.room.update({
    where: { id },
    data: {
      ...(body.status ? { status: body.status } : {}),
      ...(body.notes !== undefined ? { notes: body.notes } : {}),
    },
  });

  await writeAuditLog({
    userId: auth.session.userId,
    action: "UPDATE_ROOM",
    entity: "rooms",
    entityId: room.id,
    details: `Status: ${room.status}`,
  });

  return NextResponse.json({ room });
}
