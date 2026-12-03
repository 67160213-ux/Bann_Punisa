import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  DoorOpen,
  CalendarCheck,
  CreditCard,
  Wrench,
  FileText,
  Settings,
  Home,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { ADMIN_ROLES } from "@/lib/rbac";
import { LogoutButton } from "@/components/auth/LogoutButton";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!ADMIN_ROLES.includes(session.role)) redirect("/customer");

  const navLinks = [
    { href: "/admin", label: "Dashboard ภาพรวม", icon: LayoutDashboard },
    { href: "/admin/properties", label: "โครงการที่พัก", icon: Building2 },
    { href: "/admin/rooms", label: "ห้องพัก & สถานะ", icon: DoorOpen },
    { href: "/admin/bookings", label: "รายการจองห้อง", icon: CalendarCheck },
    { href: "/admin/payments", label: "การเงิน & ตรวจสลิป", icon: CreditCard },
    { href: "/admin/maintenance", label: "แจ้งซ่อม", icon: Wrench },
    { href: "/admin/content", label: "รีวิว / FAQ / ติดต่อ", icon: FileText },
    { href: "/admin/settings", label: "ผู้ใช้ & ตั้งค่าระบบ", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-[#073763] text-white p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="mb-6">
            <div className="font-bold text-lg tracking-tight">PUNISA PMS</div>
            <div className="text-xs text-blue-200">{session.fullName}</div>
            <span className="inline-block mt-1 text-[10px] bg-amber-500 text-white px-2 py-0.5 rounded font-semibold">
              {session.role}
            </span>
          </div>
          <nav className="space-y-1">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm hover:bg-white/10 transition"
              >
                <l.icon className="w-4 h-4 text-blue-200" />
                <span>{l.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/15 space-y-2">
          <Link href="/" className="flex items-center gap-2 text-xs text-blue-200 hover:text-white px-3 py-1.5">
            <Home className="w-4 h-4" /> ดูหน้าเว็บไซต์สาธารณะ
          </Link>
          <LogoutButton />
        </div>
      </aside>
      <main className="flex-1 p-6 lg:p-8 overflow-x-auto">{children}</main>
    </div>
  );
}
