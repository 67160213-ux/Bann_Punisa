"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Phone,
  ChevronDown,
  User,
  LogIn,
  CalendarCheck,
  Shield,
  MessageCircle,
} from "lucide-react";

interface UserSessionInfo {
  id: string;
  fullName: string;
  role: string;
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [oneSaensukOpen, setOneSaensukOpen] = useState(false);
  const [user, setUser] = useState<UserSessionInfo | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});
  }, [pathname]);

  const isAdmin = user && ["SUPER_ADMIN", "ADMIN", "STAFF", "ACCOUNTANT"].includes(user.role);

  const navItems = [
    { href: "/", label: "หน้าแรก" },
    { href: "/properties/greenplace", label: "กรีนเพลส" },
    { href: "/properties/baanpunisa", label: "บ้านภูณิศา" },
    { href: "/properties/punisavilla", label: "ภูณิศาวิลล่า" },
    {
      href: "/properties/onesaensuk",
      label: "วันแสนสุข",
      children: [
        { href: "/properties/onesaensuk?type=DAILY", label: "One Saensuk ห้องพักรายวัน" },
        { href: "/properties/onesaensuk?type=MONTHLY", label: "One Saensuk ห้องพักรายเดือน" },
      ],
    },
    { href: "/properties/the-beach-bangsaen", label: "เดอะบีชบางแสน" },
    { href: "/properties", label: "ที่พักในเครือ" },
    { href: "/reviews", label: "รีวิวที่พัก" },
    { href: "/faq", label: "คำถามที่พบบ่อย" },
    { href: "/contact", label: "ติดต่อเรา" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-sm border-b border-slate-200">
      {/* Top Info Bar */}
      <div className="bg-[#1C3A79] text-white text-xs py-1.5">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <a href="tel:038395160" className="flex items-center gap-1 hover:text-blue-200 transition">
              <Phone className="w-3.5 h-3.5" />
              <span>038-395-160 / 081-910-2002</span>
            </a>
            <span className="hidden sm:inline text-blue-200">|</span>
            <a
              href="https://lin.ee/k7Povog"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center gap-1 hover:text-blue-200 transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>LINE: @baanpunisa</span>
            </a>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                {isAdmin ? (
                  <Link
                    href="/admin"
                    className="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 text-white px-2.5 py-0.5 rounded font-medium transition"
                  >
                    <Shield className="w-3 h-3" />
                    Admin Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/customer"
                    className="flex items-center gap-1 bg-white/15 hover:bg-white/25 px-2.5 py-0.5 rounded transition"
                  >
                    <User className="w-3 h-3" />
                    <span>{user.fullName}</span>
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link href="/login" className="flex items-center gap-1 hover:text-blue-200 transition">
                  <LogIn className="w-3.5 h-3.5" />
                  <span>เข้าสู่ระบบ</span>
                </Link>
                <span className="text-blue-300">|</span>
                <Link href="/register" className="hover:text-blue-200 transition">
                  สมัครสมาชิก
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#1C3A79] to-[#4468AF] flex items-center justify-center text-white font-bold text-lg shadow-sm">
            P
          </div>
          <div className="leading-tight">
            <div className="font-bold text-[#1C3A79] text-base tracking-tight">PUNISA RESIDENT</div>
            <div className="text-[11px] text-slate-500">ภูณิศา เรสซิเดนท์ บางแสน</div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-1 text-sm font-medium text-[#21333F]">
          {navItems.map((item) =>
            item.children ? (
              <div
                key={item.href}
                className="relative group"
                onMouseEnter={() => setOneSaensukOpen(true)}
                onMouseLeave={() => setOneSaensukOpen(false)}
              >
                <Link
                  href={item.href}
                  className={`px-2.5 py-2 rounded-md flex items-center gap-1 hover:text-[#1C3A79] hover:bg-blue-50/70 transition ${
                    pathname.startsWith(item.href) ? "text-[#1C3A79] font-semibold bg-blue-50" : ""
                  }`}
                >
                  {item.label}
                  <ChevronDown className="w-3.5 h-3.5" />
                </Link>
                {oneSaensukOpen && (
                  <div className="absolute left-0 top-full w-56 bg-white rounded-lg shadow-lg border border-slate-100 py-1.5 z-50">
                    {item.children.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        className="block px-4 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-[#1C3A79]"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 py-2 rounded-md whitespace-nowrap hover:text-[#1C3A79] hover:bg-blue-50/70 transition ${
                  pathname === item.href ? "text-[#1C3A79] font-semibold bg-blue-50" : ""
                }`}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/booking"
            className="hidden sm:inline-flex items-center gap-1.5 bg-[#1C3A79] hover:bg-[#073763] text-white text-sm font-medium px-4 py-2 rounded-lg shadow-sm transition"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>จองห้องพัก</span>
          </Link>

          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 max-h-[80vh] overflow-y-auto">
          {navItems.map((item) => (
            <div key={item.href}>
              <Link
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-md text-sm font-medium ${
                  pathname === item.href ? "bg-blue-50 text-[#1C3A79]" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
              {item.children && (
                <div className="pl-4 space-y-1 mt-1">
                  {item.children.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-1.5 text-xs text-slate-600 hover:text-[#1C3A79]"
                    >
                      • {sub.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div className="pt-2 border-t border-slate-100">
            <Link
              href="/booking"
              onClick={() => setMobileOpen(false)}
              className="block w-full text-center bg-[#1C3A79] text-white py-2.5 rounded-lg text-sm font-medium"
            >
              จองห้องพักออนไลน์
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
