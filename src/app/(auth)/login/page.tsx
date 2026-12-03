"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "เข้าสู่ระบบไม่สำเร็จ");
      } else {
        const isAdmin = ["SUPER_ADMIN", "ADMIN", "STAFF", "ACCOUNTANT"].includes(data.user.role);
        router.push(isAdmin ? "/admin" : "/customer");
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
            <LogIn className="w-6 h-6" /> เข้าสู่ระบบ
          </h1>
          <p className="text-xs text-slate-500 mt-1">Punisa Resident Portal & Management</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">อีเมล</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">รหัสผ่าน</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>
          {error && <div className="text-xs text-red-600 bg-red-50 p-3 rounded-lg">{error}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1C3A79] hover:bg-[#073763] text-white font-semibold py-3 rounded-xl transition disabled:opacity-50"
          >
            {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-slate-600">
          <Link href="/forgot-password" className="text-[#1C3A79] hover:underline">
            ลืมรหัสผ่าน?
          </Link>
          <Link href="/register" className="text-[#1C3A79] font-semibold hover:underline">
            สมัครสมาชิกใหม่
          </Link>
        </div>
      </div>
    </div>
  );
}
