import { NextRequest, NextResponse } from "next/server";
import { BookingType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateBookingPrice, findAvailableRooms } from "@/services/booking.service";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const propertyId = searchParams.get("propertyId") || undefined;
  const roomTypeId = searchParams.get("roomTypeId") || undefined;
  const checkIn = searchParams.get("checkIn");
  const checkOut = searchParams.get("checkOut");
  const bookingType = (searchParams.get("bookingType") || "MONTHLY") as BookingType;

  if (!checkIn || !checkOut) {
    return NextResponse.json(
      { error: "กรุณาระบุวันที่เข้าพัก (checkIn) และวันที่ออก (checkOut)" },
      { status: 400 }
    );
  }

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime()) || checkOutDate <= checkInDate) {
    return NextResponse.json(
      { error: "ช่วงวันที่เข้าพักไม่ถูกต้อง (วันออกต้องหลังวันเข้าพัก)" },
      { status: 400 }
    );
  }

  const availableRooms = await findAvailableRooms({
    propertyId,
    roomTypeId,
    checkInDate,
    checkOutDate,
  });

  let priceSummary = null;
  if (roomTypeId) {
    const rt = await prisma.roomType.findUnique({ where: { id: roomTypeId } });
    if (rt) {
      priceSummary = calculateBookingPrice({
        bookingType,
        checkInDate,
        checkOutDate,
        dailyPrice: rt.dailyPrice,
        monthlyPrice: rt.monthlyPrice,
        depositAmount: rt.depositAmount,
      });
    }
  }

  return NextResponse.json({
    availableCount: availableRooms.length,
    rooms: availableRooms.map((r) => ({
      id: r.id,
      roomNumber: r.roomNumber,
      buildingName: r.building.name,
      floorName: r.floor.name,
      roomTypeName: r.roomType.name,
      roomTypeId: r.roomTypeId,
    })),
    priceSummary,
  });
}
