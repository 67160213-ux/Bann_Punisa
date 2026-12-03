import { NextResponse } from "next/server";
import { BookingStatus, MaintenanceStatus, PaymentStatus, RoomStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ADMIN_ROLES, requireApiAuth } from "@/lib/rbac";

export async function GET() {
  const auth = await requireApiAuth(ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  const [
    totalProperties,
    totalBuildings,
    totalRooms,
    availableRooms,
    occupiedRooms,
    pendingBookings,
    openMaintenance,
    verifiedPayments,
    pendingInvoices,
    expenses,
    propertiesWithRooms,
  ] = await Promise.all([
    prisma.property.count({ where: { deletedAt: null } }),
    prisma.building.count({ where: { deletedAt: null } }),
    prisma.room.count({ where: { deletedAt: null } }),
    prisma.room.count({ where: { deletedAt: null, status: RoomStatus.AVAILABLE } }),
    prisma.room.count({ where: { deletedAt: null, status: RoomStatus.OCCUPIED } }),
    prisma.booking.count({
      where: {
        deletedAt: null,
        status: { in: [BookingStatus.PENDING, BookingStatus.AWAITING_PAYMENT, BookingStatus.PAYMENT_VERIFICATION] },
      },
    }),
    prisma.maintenanceRequest.count({
      where: { deletedAt: null, status: { notIn: [MaintenanceStatus.COMPLETED, MaintenanceStatus.REJECTED] } },
    }),
    prisma.payment.aggregate({
      where: { deletedAt: null, status: PaymentStatus.VERIFIED },
      _sum: { amount: true },
    }),
    prisma.invoice.aggregate({
      where: { deletedAt: null, status: { in: ["ISSUED", "PARTIAL", "OVERDUE"] } },
      _sum: { totalAmount: true, paidAmount: true },
    }),
    prisma.expense.aggregate({
      where: { deletedAt: null },
      _sum: { amount: true },
    }),
    prisma.property.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        nameTh: true,
        rooms: { where: { deletedAt: null }, select: { status: true } },
        bookings: {
          where: { deletedAt: null },
          select: { totalAmount: true, status: true },
        },
      },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  const totalRevenue = verifiedPayments._sum.amount ?? 0;
  const totalExpenses = expenses._sum.amount ?? 0;
  const outstandingPayments =
    (pendingInvoices._sum.totalAmount ?? 0) - (pendingInvoices._sum.paidAmount ?? 0);
  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

  const propertyBreakdown = propertiesWithRooms.map((p) => {
    const roomsTotal = p.rooms.length;
    const roomsOccupied = p.rooms.filter((r) => r.status === RoomStatus.OCCUPIED).length;
    const bookingRevenue = p.bookings
      .filter((b) => b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.CHECKED_IN)
      .reduce((acc, b) => acc + b.totalAmount, 0);

    return {
      id: p.id,
      name: p.nameTh,
      totalRooms: roomsTotal,
      occupiedRooms: roomsOccupied,
      occupancyRate: roomsTotal > 0 ? Math.round((roomsOccupied / roomsTotal) * 100) : 0,
      revenue: bookingRevenue,
    };
  });

  return NextResponse.json({
    kpis: {
      totalProperties,
      totalBuildings,
      totalRooms,
      availableRooms,
      occupiedRooms,
      occupancyRate,
      pendingBookings,
      openMaintenance,
      monthlyRevenue: totalRevenue,
      outstandingPayments: Math.max(0, outstandingPayments),
      totalExpenses,
    },
    propertyBreakdown,
  });
}
