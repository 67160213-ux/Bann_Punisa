"use client";

import React, { useEffect, useState } from "react";
import { Building2, DoorOpen, CalendarCheck, CreditCard, Wrench, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface ReportData {
  kpis: {
    totalProperties: number;
    totalBuildings: number;
    totalRooms: number;
    availableRooms: number;
    occupiedRooms: number;
    occupancyRate: number;
    pendingBookings: number;
    openMaintenance: number;
    monthlyRevenue: number;
    outstandingPayments: number;
    totalExpenses: number;
  };
  propertyBreakdown: {
    id: string;
    name: string;
    totalRooms: number;
    occupiedRooms: number;
    occupancyRate: number;
    revenue: number;
  }[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<ReportData | null>(null);

  useEffect(() => {
    fetch("/api/reports")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return <div className="text-sm text-slate-500">กำลังโหลดข้อมูลสรุปจาก Database...</div>;
  }

  const { kpis, propertyBreakdown } = data;

  const cards = [
    { label: "โครงการทั้งหมด", value: `${kpis.totalProperties} โครงการ (${kpis.totalBuildings} อาคาร)`, icon: Building2, color: "text-[#1C3A79]" },
    { label: "ห้องพัก (ว่าง / ทั้งหมด)", value: `${kpis.availableRooms} / ${kpis.totalRooms} ห้อง`, icon: DoorOpen, color: "text-emerald-700" },
    { label: "อัตราการเข้าพัก", value: `${kpis.occupancyRate}% (${kpis.occupiedRooms} ห้อง)`, icon: TrendingUp, color: "text-blue-700" },
    { label: "การจองรอดำเนินการ", value: `${kpis.pendingBookings} รายการ`, icon: CalendarCheck, color: "text-amber-700" },
    { label: "รายรับที่ยืนยันแล้ว", value: formatCurrency(kpis.monthlyRevenue), icon: CreditCard, color: "text-emerald-700" },
    { label: "งานแจ้งซ่อมค้างอยู่", value: `${kpis.openMaintenance} รายการ`, icon: Wrench, color: "text-rose-700" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#1C3A79]">Admin Dashboard — ภาพรวมระบบบริหารที่พัก</h1>
        <p className="text-sm text-slate-600">ข้อมูลแบบ Real-time จากฐานข้อมูล PostgreSQL</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span>{c.label}</span>
              <c.icon className={`w-4 h-4 ${c.color}`} />
            </div>
            <div className={`text-2xl font-bold ${c.color}`}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Finance Summary */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">ยอดค้างชำระ (Outstanding Invoices)</div>
          <div className="text-xl font-bold text-amber-700 mt-1">{formatCurrency(kpis.outstandingPayments)}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">ค่าใช้จ่ายรวม (Expenses)</div>
          <div className="text-xl font-bold text-rose-700 mt-1">{formatCurrency(kpis.totalExpenses)}</div>
        </div>
      </div>

      {/* Occupancy & Revenue Chart by Property */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <h2 className="font-bold text-lg text-[#1C3A79]">อัตราการเข้าพักและรายได้แยกตามโครงการ</h2>
        <div className="space-y-4">
          {propertyBreakdown.map((p) => (
            <div key={p.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">{p.name}</span>
                <span className="text-xs text-slate-500">
                  เข้าพัก {p.occupiedRooms}/{p.totalRooms} ห้อง ({p.occupancyRate}%) • รายได้จอง{" "}
                  {formatCurrency(p.revenue)}
                </span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1C3A79] rounded-full transition-all"
                  style={{ width: `${Math.max(4, p.occupancyRate)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
