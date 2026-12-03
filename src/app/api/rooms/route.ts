import { NextRequest, NextResponse } from "next/server";
import { RoomStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PROPERTY_ADMIN_ROLES, requireApiAuth, writeAuditLog } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const propertyId = searchParams.get("propertyId");
  const status = searchParams.get("status") as RoomStatus | null;

  const rooms = await prisma.room.findMany({
    where: {
      deletedAt: null,
      ...(propertyId ? { propertyId } : {}),
      ...(status ? { status } : {}),
    },
    include: {
      property: { select: { id: true, nameTh: true, slug: true } },
      building: { select: { id: true, name: true, code: true } },
      floor: { select: { id: true, floorNumber: true, name: true } },
      roomType: true,
      images: { orderBy: { sortOrder: "asc" } },
      facilities: { include: { facility: true } },
    },
    orderBy: [{ propertyId: "asc" }, { roomNumber: "asc" }],
  });

  return NextResponse.json({ rooms });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(PROPERTY_ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const room = await prisma.room.create({
      data: {
        propertyId: body.propertyId,
        buildingId: body.buildingId,
        floorId: body.floorId,
        roomTypeId: body.roomTypeId,
        roomNumber: String(body.roomNumber).trim(),
        status: body.status || RoomStatus.AVAILABLE,
        notes: body.notes || null,
      },
    });

    await writeAuditLog({
      userId: auth.session.userId,
      action: "CREATE_ROOM",
      entity: "rooms",
      entityId: room.id,
      details: `Room ${room.roomNumber}`,
    });

    return NextResponse.json({ room }, { status: 201 });
  } catch (error) {
    console.error("POST /api/rooms error:", error);
    return NextResponse.json({ error: "ไม่สามารถสร้างห้องพักได้" }, { status: 400 });
  }
}
