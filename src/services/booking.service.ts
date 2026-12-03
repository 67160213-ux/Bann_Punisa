import { BookingStatus, BookingType, RoomStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = [
  BookingStatus.PENDING,
  BookingStatus.AWAITING_PAYMENT,
  BookingStatus.PAYMENT_VERIFICATION,
  BookingStatus.CONFIRMED,
  BookingStatus.CHECKED_IN,
];

export function calculateBookingPrice(params: {
  bookingType: BookingType;
  checkInDate: Date;
  checkOutDate: Date;
  dailyPrice: number | null;
  monthlyPrice: number | null;
  depositAmount: number;
}) {
  const msPerDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.max(
    1,
    Math.ceil((params.checkOutDate.getTime() - params.checkInDate.getTime()) / msPerDay)
  );

  if (params.bookingType === BookingType.DAILY) {
    const rate = params.dailyPrice ?? 690;
    const baseAmount = rate * diffDays;
    return {
      units: diffDays,
      unitLabel: "คืน",
      baseAmount,
      depositAmount: params.depositAmount,
      totalAmount: baseAmount + params.depositAmount,
    };
  }

  const months = Math.max(1, Math.round(diffDays / 30));
  const rate = params.monthlyPrice ?? 3500;
  const baseAmount = rate; // First month rent + deposit on move-in
  return {
    units: months,
    unitLabel: "เดือน",
    baseAmount,
    depositAmount: params.depositAmount,
    totalAmount: baseAmount + params.depositAmount,
  };
}

export async function findAvailableRooms(params: {
  propertyId?: string;
  roomTypeId?: string;
  checkInDate: Date;
  checkOutDate: Date;
}) {
  const rooms = await prisma.room.findMany({
    where: {
      deletedAt: null,
      status: { notIn: [RoomStatus.MAINTENANCE, RoomStatus.UNAVAILABLE] },
      ...(params.propertyId ? { propertyId: params.propertyId } : {}),
      ...(params.roomTypeId ? { roomTypeId: params.roomTypeId } : {}),
    },
    include: {
      roomType: true,
      building: true,
      floor: true,
      bookings: {
        where: {
          deletedAt: null,
          status: { in: ACTIVE_BOOKING_STATUSES },
          checkInDate: { lt: params.checkOutDate },
          checkOutDate: { gt: params.checkInDate },
        },
        select: { id: true },
      },
    },
    orderBy: { roomNumber: "asc" },
  });

  return rooms.filter((r) => r.bookings.length === 0);
}
