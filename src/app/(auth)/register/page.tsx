"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, ArrowLeft } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "สมัครสมาชิกไม่สำเร็จ");
      } else {
        router.push("/customer");
        router.refresh();
      }
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#1C3A79]">
          <ArrowLeft className="w-3.5 h-3.5" /> กลับหน้าหลัก
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-[#1C3A79] flex items-center gap-2">
            <UserPlus className="w-6 h-6" /> สมัครสมาชิกผู้เช่า
          </h1>
          <p className="text-xs text-slate-500 mt-1">เพื่อจองห้องพัก ดูประวัติชำระเงิน และแจ้งซ่อมออนไลน์</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="ชื่อ-นามสกุล *"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <input
            type="tel"
            placeholder="เบอร์โทรศัพท์ *"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <input
            type="email"
            placeholder="อีเมล *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            placeholder="รหัสผ่าน (อย่างน้อย 6 ตัวอักษร) *"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          {error && <div className="text-xs text-red-600 bg-red-50 p-3 rounded-lg">{error}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1C3A79] hover:bg-[#073763] text-white font-semibold py-3 rounded-xl transition disabled:opacity-50"
          >
            {loading ? "กำลังสมัครสมาชิก..." : "สมัครสมาชิก"}
          </button>
        </form>

        <div className="text-center text-xs text-slate-600">
          มีบัญชีอยู่แล้ว?{" "}
          <Link href="/login" className="text-[#1C3A79] font-semibold hover:underline">
            เข้าสู่ระบบ
          </Link>
        </div>
      </div>
    </div>
  );
}
