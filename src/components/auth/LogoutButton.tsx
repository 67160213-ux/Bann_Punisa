"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();
  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="w-full flex items-center gap-2 text-xs text-red-200 hover:text-white hover:bg-red-500/20 px-3 py-2 rounded-lg transition"
    >
      <LogOut className="w-4 h-4" />
      <span>ออกจากระบบ</span>
    </button>
  );
}
