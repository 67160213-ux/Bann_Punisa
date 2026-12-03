"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [devToken, setDevToken] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setMessage(data.message || data.error);
    if (data.devResetToken) setDevToken(data.devResetToken);
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-5">
        <h1 className="text-xl font-bold text-[#1C3A79]">ลืมรหัสผ่าน</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="กรอกอีเมลของคุณ"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="w-full bg-[#1C3A79] text-white font-semibold py-2.5 rounded-xl text-sm"
          >
            ขอลิงก์ตั้งรหัสผ่านใหม่
          </button>
        </form>
        {message && <div className="text-xs bg-blue-50 text-[#1C3A79] p-3 rounded-lg">{message}</div>}
        {devToken && (
          <div className="text-xs bg-amber-50 p-3 rounded-lg">
            Dev Preview:{" "}
            <Link href={`/reset-password?token=${devToken}`} className="underline font-semibold">
              คลิกเพื่อตั้งรหัสผ่านใหม่
            </Link>
          </div>
        )}
        <Link href="/login" className="block text-center text-xs text-slate-500 hover:underline">
          กลับไปหน้าเข้าสู่ระบบ
        </Link>
      </div>
    </div>
  );
}
