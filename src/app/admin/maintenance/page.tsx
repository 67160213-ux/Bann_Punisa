"use client";

import React, { useEffect, useState } from "react";

interface MaintenanceRow {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  requesterName: string;
  property: { nameTh: string };
  room: { roomNumber: string };
}

export default function AdminMaintenancePage() {
  const [requests, setRequests] = useState<MaintenanceRow[]>([]);

  const load = () => {
    fetch("/api/maintenance").then((r) => r.json()).then((d) => setRequests(d.requests || []));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/maintenance/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1C3A79]">จัดการงานแจ้งซ่อม (Maintenance)</h1>
      <div className="space-y-3">
        {requests.map((r) => (
          <div key={r.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-bold text-[#1C3A79]">{r.ticketNumber} — {r.title}</div>
              <div className="text-xs text-slate-500">
                {r.property.nameTh} ห้อง {r.room.roomNumber} • ผู้แจ้ง: {r.requesterName} • ความเร่งด่วน: {r.priority}
              </div>
              <p className="text-xs text-slate-600 mt-1">{r.description}</p>
            </div>
            <select
              value={r.status}
              onChange={(e) => updateStatus(r.id, e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-medium"
            >
              <option value="SUBMITTED">SUBMITTED</option>
              <option value="RECEIVED">RECEIVED</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="WAITING_FOR_PARTS">WAITING_FOR_PARTS</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
