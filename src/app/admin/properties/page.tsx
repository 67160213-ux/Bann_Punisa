"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface PropItem {
  id: string;
  slug: string;
  nameTh: string;
  nameEn: string;
  propertyType: string;
  minPriceMonthly: number | null;
  minPriceDaily: number | null;
  isPublished: boolean;
  _count?: { rooms: number };
}

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<PropItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [slug, setSlug] = useState("");
  const [nameTh, setNameTh] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [propertyType, setPropertyType] = useState("APARTMENT");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [minPriceMonthly, setMinPriceMonthly] = useState("3500");
  const [msg, setMsg] = useState("");

  const load = () => {
    fetch("/api/properties?all=true").then((r) => r.json()).then((d) => setProperties(d.properties || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, nameTh, nameEn, propertyType, address, description, minPriceMonthly: Number(minPriceMonthly) }),
    });
    const data = await res.json();
    if (res.ok) {
      setShowForm(false);
      setSlug("");
      setNameTh("");
      setNameEn("");
      load();
    } else {
      setMsg(data.error);
    }
  };

  const togglePublish = async (p: PropItem) => {
    await fetch(`/api/properties/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !p.isPublished }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#1C3A79]">จัดการโครงการที่พัก</h1>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="bg-[#1C3A79] text-white text-sm font-medium px-4 py-2 rounded-xl flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> เพิ่มโครงการใหม่
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 max-w-2xl">
          <div className="grid sm:grid-cols-2 gap-3">
            <input type="text" placeholder="Slug (เช่น greenplace-2)" value={slug} onChange={(e) => setSlug(e.target.value)} required className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
              <option value="FEMALE_DORM">หอพักหญิง</option>
              <option value="MALE_DORM">หอพักชาย</option>
              <option value="MIXED_DORM">หอพักชาย/หญิง</option>
              <option value="APARTMENT">อพาร์ทเม้นท์</option>
              <option value="CONDO">คอนโด</option>
              <option value="TOWNHOUSE">ทาวน์เฮาส์</option>
            </select>
            <input type="text" placeholder="ชื่อโครงการ (ไทย)" value={nameTh} onChange={(e) => setNameTh(e.target.value)} required className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            <input type="text" placeholder="ชื่อโครงการ (อังกฤษ)" value={nameEn} onChange={(e) => setNameEn(e.target.value)} required className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          </div>
          <input type="text" placeholder="ที่อยู่" value={address} onChange={(e) => setAddress(e.target.value)} required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <input type="number" placeholder="ราคาเริ่มต้น/เดือน" value={minPriceMonthly} onChange={(e) => setMinPriceMonthly(e.target.value)} className="w-48 border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <textarea rows={3} placeholder="รายละเอียดโครงการ" value={description} onChange={(e) => setDescription(e.target.value)} required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          {msg && <div className="text-xs text-red-600">{msg}</div>}
          <button type="submit" className="bg-[#1C3A79] text-white px-5 py-2 rounded-xl text-sm font-semibold">บันทึกโครงการ</button>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">ชื่อโครงการ</th>
              <th className="px-4 py-3">ประเภท</th>
              <th className="px-4 py-3">ห้องพัก</th>
              <th className="px-4 py-3">ราคาเริ่มต้น</th>
              <th className="px-4 py-3">สถานะ</th>
              <th className="px-4 py-3 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {properties.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-[#1C3A79]">{p.nameTh}</div>
                  <div className="text-xs text-slate-400">/{p.slug}</div>
                </td>
                <td className="px-4 py-3 text-xs">{p.propertyType}</td>
                <td className="px-4 py-3 text-xs">{p._count?.rooms ?? 0} ห้อง</td>
                <td className="px-4 py-3 text-xs">
                  {p.minPriceMonthly ? `${formatCurrency(p.minPriceMonthly)}/ด.` : "-"}
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${p.isPublished ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                    {p.isPublished ? "เผยแพร่" : "ซ่อน"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => togglePublish(p)}
                    className="text-xs text-[#1C3A79] hover:underline font-medium"
                  >
                    {p.isPublished ? "ซ่อน" : "เผยแพร่"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
