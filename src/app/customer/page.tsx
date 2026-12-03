import React from "react";
import Link from "next/link";
import { CalendarCheck, CreditCard, Wrench, Bell } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDateTh } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardPage() {
  const session = await getSession();
  if (!session) return null;

  const [bookings, tenants, notifications] = await Promise.all([
    session.customerId
      ? prisma.booking.findMany({
          where: { customerId: session.customerId, deletedAt: null },
          include: { property: true, room: true },
          orderBy: { createdAt: "desc" },
          take: 5,
        })
      : [],
    session.customerId
      ? prisma.tenant.findMany({
          where: { customerId: session.customerId, isActive: true },
          include: { room: { include: { property: true } } },
        })
      : [],
    prisma.notification.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1C3A79]">สวัสดีคุณ {session.fullName}</h1>
        <p className="text-sm text-slate-600">ภาพรวมการเช่าพักอาศัย การชำระเงิน และการแจ้งซ่อมของคุณ</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>สัญญาเช่าที่ใช้งานอยู่</span>
            <CalendarCheck className="w-4 h-4 text-[#1C3A79]" />
          </div>
          <div className="text-2xl font-bold text-[#1C3A79]">{tenants.length} ห้อง</div>
          {tenants[0] && (
            <div className="text-xs text-slate-500 mt-1">
              {tenants[0].room.property.nameTh} ห้อง {tenants[0].room.roomNumber}
            </div>
          )}
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>ประวัติการจองทั้งหมด</span>
            <CreditCard className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-[#1C3A79]">{bookings.length} รายการ</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
            <span>แจ้งซ่อม / บริการ</span>
            <Wrench className="w-4 h-4 text-amber-600" />
          </div>
          <Link href="/customer/maintenance" className="text-sm font-semibold text-[#1C3A79] hover:underline">
            แจ้งซ่อมออนไลน์ →
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[#1C3A79]">การจองล่าสุด</h2>
            <Link href="/customer/bookings" className="text-xs text-[#4468AF] hover:underline">ดูทั้งหมด</Link>
          </div>
          {bookings.length === 0 ? (
            <p className="text-sm text-slate-500">ยังไม่มีประวัติการจอง</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-sm">
                  <div>
                    <div className="font-semibold text-[#1C3A79]">{b.bookingNumber}</div>
                    <div className="text-xs text-slate-500">
                      {b.property.nameTh} ห้อง {b.room.roomNumber} • {formatDateTh(b.checkInDate)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-xs text-[#1C3A79]">{formatCurrency(b.totalAmount)}</div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-[#1C3A79] font-medium">
                      {b.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-bold text-[#1C3A79] flex items-center gap-2">
            <Bell className="w-4 h-4" /> การแจ้งเตือนล่าสุด
          </h2>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500">ไม่มีการแจ้งเตือนใหม่</p>
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div key={n.id} className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                  <div className="font-semibold text-[#1C3A79]">{n.title}</div>
                  <p className="text-slate-600">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
