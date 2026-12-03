"use client";

import React, { useEffect, useState } from "react";
import { formatCurrency, formatDateTh } from "@/lib/utils";

interface BookingRow {
  id: string;
  bookingNumber: string;
  guestName: string;
  guestPhone: string;
  bookingType: string;
  status: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  property: { nameTh: string };
  room: { roomNumber: string };
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);

  const load = () => {
    fetch("/api/bookings").then((r) => r.json()).then((d) => setBookings(d.bookings || []));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/bookings/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1C3A79]">จัดการรายการจองห้องพัก</h1>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">หมายเลขจอง</th>
              <th className="px-4 py-3">ผู้จอง</th>
              <th className="px-4 py-3">โครงการ / ห้อง</th>
              <th className="px-4 py-3">วันที่เข้า-ออก</th>
              <th className="px-4 py-3">ยอดรวม</th>
              <th className="px-4 py-3">สถานะ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-semibold text-[#1C3A79]">{b.bookingNumber}</td>
                <td className="px-4 py-3 text-xs">
                  <div>{b.guestName}</div>
                  <div className="text-slate-400">{b.guestPhone}</div>
                </td>
                <td className="px-4 py-3 text-xs">
                  {b.property.nameTh} (ห้อง {b.room.roomNumber})
                </td>
                <td className="px-4 py-3 text-xs">
                  {formatDateTh(b.checkInDate)} - {formatDateTh(b.checkOutDate)}
                </td>
                <td className="px-4 py-3 font-semibold text-xs">{formatCurrency(b.totalAmount)}</td>
                <td className="px-4 py-3">
                  <select
                    value={b.status}
                    onChange={(e) => updateStatus(b.id, e.target.value)}
                    className="border border-slate-300 rounded-lg px-2 py-1 text-xs"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="AWAITING_PAYMENT">AWAITING_PAYMENT</option>
                    <option value="PAYMENT_VERIFICATION">PAYMENT_VERIFICATION</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="CHECKED_IN">CHECKED_IN</option>
                    <option value="CHECKED_OUT">CHECKED_OUT</option>
                    <option value="CANCELLED">CANCELLED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
