"use client";

import React, { useEffect, useState } from "react";
import { Wrench } from "lucide-react";

interface MaintenanceItem {
  id: string;
  ticketNumber: string;
  category: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  resolutionNote: string | null;
  property: { nameTh: string };
  room: { roomNumber: string };
}

export default function CustomerMaintenancePage() {
  const [requests, setRequests] = useState<MaintenanceItem[]>([]);
  const [properties, setProperties] = useState<{ id: string; nameTh: string }[]>([]);
  const [rooms, setRooms] = useState<{ id: string; roomNumber: string; propertyId: string }[]>([]);
  const [propertyId, setPropertyId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [category, setCategory] = useState("AC");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [msg, setMsg] = useState("");

  const loadData = () => {
    fetch("/api/maintenance").then((r) => r.json()).then((d) => setRequests(d.requests || []));
  };

  useEffect(() => {
    loadData();
    fetch("/api/properties")
      .then((r) => r.json())
      .then((d) => {
        setProperties(d.properties || []);
        if (d.properties?.[0]) setPropertyId(d.properties[0].id);
      });
    fetch("/api/rooms")
      .then((r) => r.json())
      .then((d) => setRooms(d.rooms || []));
  }, []);

  const filteredRooms = rooms.filter((r) => r.propertyId === propertyId);
  const effectiveRoomId = filteredRooms.some((r) => r.id === roomId)
    ? roomId
    : filteredRooms[0]?.id || "";

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "maintenance");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) setImageUrl(data.url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/maintenance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        propertyId,
        roomId: effectiveRoomId,
        category,
        title,
        description,
        imageUrls: imageUrl ? [imageUrl] : [],
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`ส่งคำร้องแจ้งซ่อม ${data.request.ticketNumber} เรียบร้อยแล้ว`);
      setTitle("");
      setDescription("");
      setImageUrl("");
      loadData();
    } else {
      setMsg(data.error);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-[#1C3A79]">ระบบแจ้งซ่อมออนไลน์</h1>

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 max-w-2xl">
        <h2 className="font-bold text-[#1C3A79] flex items-center gap-2">
          <Wrench className="w-4 h-4" /> แจ้งซ่อม / แจ้งปัญหาห้องพัก
        </h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
            {properties.map((p) => (
              <option key={p.id} value={p.id}>{p.nameTh}</option>
            ))}
          </select>
          <select value={effectiveRoomId} onChange={(e) => setRoomId(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
            {filteredRooms.map((r) => (
              <option key={r.id} value={r.id}>ห้อง {r.roomNumber}</option>
            ))}
          </select>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
            <option value="AC">เครื่องปรับอากาศ</option>
            <option value="PLUMBING">ประปา / ท่อน้ำ</option>
            <option value="ELECTRICAL">ไฟฟ้า</option>
            <option value="FURNITURE">เฟอร์นิเจอร์ / ประตู</option>
            <option value="INTERNET">อินเทอร์เน็ต / Wi-Fi</option>
            <option value="OTHER">อื่นๆ</option>
          </select>
        </div>
        <input
          type="text"
          placeholder="หัวข้อปัญหา *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm"
        />
        <textarea
          rows={3}
          placeholder="รายละเอียดอาการ *"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm"
        />
        <div>
          <label className="block text-xs text-slate-500 mb-1">แนบรูปภาพประกอบ (ถ้ามี)</label>
          <input type="file" accept="image/*" onChange={handleUpload} className="text-xs" />
        </div>
        {msg && <div className="text-xs bg-blue-50 text-[#1C3A79] p-3 rounded-lg">{msg}</div>}
        <button type="submit" className="bg-[#1C3A79] text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
          ส่งคำร้องแจ้งซ่อม
        </button>
      </form>

      <div className="space-y-3">
        <h2 className="font-bold text-[#1C3A79]">รายการแจ้งซ่อมของคุณ</h2>
        {requests.map((r) => (
          <div key={r.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap justify-between gap-3">
            <div>
              <div className="font-bold text-sm text-[#1C3A79]">{r.ticketNumber} — {r.title}</div>
              <div className="text-xs text-slate-500">{r.property.nameTh} ห้อง {r.room.roomNumber} • {r.category}</div>
              <p className="text-xs text-slate-600 mt-1">{r.description}</p>
              {r.resolutionNote && <p className="text-xs text-emerald-700 mt-1">หมายเหตุช่าง: {r.resolutionNote}</p>}
            </div>
            <div className="text-right">
              <span className="text-xs px-2.5 py-1 rounded-full bg-blue-50 text-[#1C3A79] font-semibold">
                {r.status}
              </span>
              <div className="text-[11px] text-slate-400 mt-1">ความเร่งด่วน: {r.priority}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
