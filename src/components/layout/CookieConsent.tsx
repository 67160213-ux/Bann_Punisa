"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("punisa_cookie_consent");
    if (!consent) {
      const id = setTimeout(() => setVisible(true), 0);
      return () => clearTimeout(id);
    }
  }, []);

  const accept = () => {
    localStorage.setItem("punisa_cookie_consent", "accepted");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-6 md:right-auto md:max-w-md z-50 bg-white border border-slate-200 shadow-xl rounded-xl p-4">
      <p className="text-xs text-slate-600 leading-relaxed mb-3">
        เว็บไซต์ภูณิศา เรสซิเดนท์ ใช้คุกกี้ที่จำเป็นเพื่อความปลอดภัยและพัฒนาประสบการณ์การใช้งานของคุณ{" "}
        <Link href="/legal/cookie-policy" className="text-[#1C3A79] underline font-medium">
          อ่านนโยบายคุกกี้
        </Link>
      </p>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={accept}
          className="bg-[#1C3A79] hover:bg-[#073763] text-white text-xs font-medium px-4 py-2 rounded-lg transition"
        >
          ยอมรับทั้งหมด
        </button>
      </div>
    </div>
  );
}
