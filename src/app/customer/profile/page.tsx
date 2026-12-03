"use client";

import React, { useEffect, useState } from "react";

export default function CustomerProfilePage() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [lineId, setLineId] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setFullName(d.user.fullName || "");
          setPhone(d.user.phone || "");
          setAddress(d.user.customer?.address || "");
          setEmergencyContact(d.user.customer?.emergencyContact || "");
          setEmergencyPhone(d.user.customer?.emergencyPhone || "");
          setLineId(d.user.customer?.lineId || "");
        }
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, phone, address, emergencyContact, emergencyPhone, lineId }),
    });
    if (res.ok) setMsg("บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว");
    else setMsg("ไม่สามารถบันทึกข้อมูลได้");
  };

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-bold text-[#1C3A79]">แก้ไขข้อมูลส่วนตัว</h1>
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">ชื่อ-นามสกุล</label>
          <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">เบอร์โทรศัพท์</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">LINE ID</label>
            <input type="text" value={lineId} onChange={(e) => setLineId(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">ที่อยู่ตามบัตรประชาชน</label>
          <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">ผู้ติดต่อฉุกเฉิน</label>
            <input type="text" value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">เบอร์ติดต่อฉุกเฉิน</label>
            <input type="text" value={emergencyPhone} onChange={(e) => setEmergencyPhone(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm" />
          </div>
        </div>
        {msg && <div className="text-xs bg-emerald-50 text-emerald-700 p-3 rounded-lg">{msg}</div>}
        <button type="submit" className="bg-[#1C3A79] text-white px-6 py-2.5 rounded-xl text-sm font-semibold">
          บันทึกข้อมูล
        </button>
      </form>
    </div>
  );
}
