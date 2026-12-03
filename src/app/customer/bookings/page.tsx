"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrency, formatDateTh } from "@/lib/utils";

interface BookingItem {
  id: string;
  bookingNumber: string;
  bookingType: string;
  status: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  property: { nameTh: string };
  roomType: { name: string };
  room: { roomNumber: string };
}

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = () => {
    fetch("/api/bookings")
      .then((r) => r.json())
      .then((d) => setBookings(d.bookings || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const cancelBooking = async (id: string) => {
    if (!confirm("ยืนยันการยกเลิกการจองนี้?")) return;
    await fetch(`/api/bookings/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED", cancelReason: "ยกเลิกโดยลูกค้า" }),
    });
    loadBookings();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#1C3A79]">ประวัติการจองห้องพัก</h1>
        <Link href="/booking" className="bg-[#1C3A79] text-white text-sm font-medium px-4 py-2 rounded-xl">
          + จองห้องเพิ่ม
        </Link>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">กำลังโหลดข้อมูล...</div>
      ) : bookings.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
          ยังไม่มีประวัติการจองห้องพัก
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="font-bold text-[#1C3A79]">{b.bookingNumber}</div>
                <div className="text-sm text-slate-700">
                  {b.property.nameTh} — {b.roomType.name} (ห้อง {b.room.roomNumber})
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  เข้าพัก: {formatDateTh(b.checkInDate)} ถึง {formatDateTh(b.checkOutDate)} ({b.bookingType})
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="font-bold text-[#1C3A79]">{formatCurrency(b.totalAmount)}</div>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1C3A79] font-semibold">
                    {b.status}
                  </span>
                </div>
                {(b.status === "PENDING" || b.status === "AWAITING_PAYMENT") && (
                  <button
                    type="button"
                    onClick={() => cancelBooking(b.id)}
                    className="text-xs text-red-600 border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-lg"
                  >
                    ยกเลิก
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
