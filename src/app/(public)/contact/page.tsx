"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Phone, Mail, MapPin, MessageCircle, Send } from "lucide-react";

function ContactContent() {
  const searchParams = useSearchParams();
  const initialProp = searchParams.get("property") || "";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [propertyInterest, setPropertyInterest] = useState(initialProp);
  const [subject, setSubject] = useState(initialProp ? `นัดหมายเข้าชมห้อง / สอบถาม ${initialProp}` : "");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("");
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, email, propertyInterest, subject, message }),
    });
    const data = await res.json();
    if (res.ok) {
      setStatus(data.message);
      setName("");
      setPhone("");
      setEmail("");
      setSubject("");
      setMessage("");
    } else {
      setStatus(data.error || "เกิดข้อผิดพลาด");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 grid lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-[#1C3A79]">ติดต่อเรา (Contact Us)</h1>
          <p className="text-sm text-slate-600 mt-1">
            สอบถามห้องว่าง นัดหมายเข้าชมโครงการ หรือติดต่อสำนักงานใหญ่ภูณิศา เรสซิเดนท์
          </p>
        </div>

        <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-6 space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#1C3A79] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[#1C3A79]">สำนักงานใหญ่</div>
              <p className="text-slate-600">
                108/7-8 ซอยคอนโดเคียงมอ ถนนมาบมะยม ตำบลแสนสุข อำเภอเมือง จังหวัดชลบุรี 20130
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-[#1C3A79]" />
            <span>038-395-160, 081-910-2002, 086-324-1177</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-[#1C3A79]" />
            <span>office.punisa@gmail.com</span>
          </div>
          <div className="flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-[#1C3A79]" />
            <span>LINE Official: @baanpunisa | @one85 (วันแสนสุข)</span>
          </div>
          <div className="pt-2 text-xs text-slate-500">
            Facebook: Punisa Resident / Onesaensuk Bangsaen • TikTok: @punisa.resident
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-[#1C3A79]">ส่งข้อความ / นัดหมายเข้าชมห้อง</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="ชื่อ-นามสกุล *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
            />
            <input
              type="tel"
              placeholder="เบอร์โทรศัพท์ *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="email"
              placeholder="อีเมล (ถ้ามี)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="โครงการที่สนใจ"
              value={propertyInterest}
              onChange={(e) => setPropertyInterest(e.target.value)}
              className="border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>
          <input
            type="text"
            placeholder="หัวข้อติดต่อ *"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <textarea
            rows={4}
            placeholder="รายละเอียด / วันเวลาที่สะดวกเข้าชม..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          {status && <div className="text-sm text-[#1C3A79] bg-blue-50 p-3 rounded-lg">{status}</div>}
          <button
            type="submit"
            className="bg-[#1C3A79] hover:bg-[#073763] text-white font-semibold px-6 py-3 rounded-xl inline-flex items-center gap-2 transition"
          >
            <Send className="w-4 h-4" />
            <span>ส่งข้อความถึงเจ้าหน้าที่</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="max-w-6xl mx-auto px-4 py-12 text-center">กำลังโหลด...</div>}>
      <ContactContent />
    </Suspense>
  );
}
