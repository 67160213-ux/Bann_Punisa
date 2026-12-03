"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function ResetContent() {
  const sp = useSearchParams();
  const router = useRouter();
  const token = sp.get("token") || "";
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg("ตั้งรหัสผ่านใหม่สำเร็จ กำลังพาไปหน้าเข้าสู่ระบบ...");
      setTimeout(() => router.push("/login"), 1500);
    } else {
      setMsg(data.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-5">
        <h1 className="text-xl font-bold text-[#1C3A79]">ตั้งรหัสผ่านใหม่</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            placeholder="รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <button type="submit" className="w-full bg-[#1C3A79] text-white font-semibold py-2.5 rounded-xl text-sm">
            บันทึกรหัสผ่านใหม่
          </button>
        </form>
        {msg && <div className="text-xs bg-blue-50 text-[#1C3A79] p-3 rounded-lg">{msg}</div>}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <ResetContent />
    </Suspense>
  );
}
