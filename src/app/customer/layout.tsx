import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, CalendarCheck, CreditCard, Wrench, User, Home } from "lucide-react";
import { getSession } from "@/lib/auth";
import { LogoutButton } from "@/components/auth/LogoutButton";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const links = [
    { href: "/customer", label: "ภาพรวมบัญชี", icon: LayoutDashboard },
    { href: "/customer/bookings", label: "ประวัติการจอง", icon: CalendarCheck },
    { href: "/customer/payments", label: "ชำระเงิน & ใบเสร็จ", icon: CreditCard },
    { href: "/customer/maintenance", label: "แจ้งซ่อมออนไลน์", icon: Wrench },
    { href: "/customer/profile", label: "ข้อมูลส่วนตัว", icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-[#1C3A79] text-white p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="mb-6">
            <div className="font-bold text-lg">PUNISA PORTAL</div>
            <div className="text-xs text-blue-200">{session.fullName}</div>
          </div>
          <nav className="space-y-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm hover:bg-white/10 transition"
              >
                <l.icon className="w-4 h-4" />
                <span>{l.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/15 space-y-2">
          <Link href="/" className="flex items-center gap-2 text-xs text-blue-200 hover:text-white px-3 py-1.5">
            <Home className="w-4 h-4" /> กลับหน้าเว็บไซต์หลัก
          </Link>
          <LogoutButton />
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-8">{children}</main>
    </div>
  );
}
