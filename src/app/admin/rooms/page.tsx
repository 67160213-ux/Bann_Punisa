"use client";

import React, { useEffect, useState } from "react";

interface RoomItem {
  id: string;
  roomNumber: string;
  status: string;
  property: { nameTh: string };
  building: { name: string };
  floor: { name: string };
  roomType: { name: string; monthlyPrice: number | null; dailyPrice: number | null };
}

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const load = () => {
    fetch("/api/rooms").then((r) => r.json()).then((d) => setRooms(d.rooms || []));
  };

  useEffect(() => {
    load();
  }, []);

  const changeStatus = async (id: string, status: string) => {
    setErrorMsg("");
    const res = await fetch(`/api/rooms/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error);
    } else {
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1C3A79]">จัดการห้องพักและสถานะห้อง</h1>
        <p className="text-xs text-slate-500">ระบบป้องกันการเปลี่ยนสถานะเป็นซ่อมบำรุง/ปิดปรับปรุงหากห้องมีการจองที่ยังมีผลอยู่</p>
      </div>

      {errorMsg && <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-sm">{errorMsg}</div>}

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">โครงการ</th>
              <th className="px-4 py-3">ห้อง / อาคาร</th>
              <th className="px-4 py-3">ประเภทห้อง</th>
              <th className="px-4 py-3">สถานะ</th>
              <th className="px-4 py-3">เปลี่ยนสถานะ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rooms.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-medium text-[#1C3A79]">{r.property.nameTh}</td>
                <td className="px-4 py-3 text-xs">
                  ห้อง {r.roomNumber} ({r.building.name} • {r.floor.name})
                </td>
                <td className="px-4 py-3 text-xs">{r.roomType.name}</td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1C3A79] font-semibold">
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={r.status}
                    onChange={(e) => changeStatus(r.id, e.target.value)}
                    className="border border-slate-300 rounded-lg px-2 py-1 text-xs"
                  >
                    <option value="AVAILABLE">AVAILABLE (ว่าง)</option>
                    <option value="RESERVED">RESERVED (จองแล้ว)</option>
                    <option value="OCCUPIED">OCCUPIED (มีผู้พัก)</option>
                    <option value="MAINTENANCE">MAINTENANCE (ซ่อมบำรุง)</option>
                    <option value="UNAVAILABLE">UNAVAILABLE (ปิดใช้งาน)</option>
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
