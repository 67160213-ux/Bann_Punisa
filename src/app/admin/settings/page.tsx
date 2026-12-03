"use client";

import React, { useEffect, useState } from "react";

interface UserRow {
  id: string;
  email: string;
  fullName: string;
  isActive: boolean;
  role: { id: string; code: string; name: string };
}

interface SettingRow {
  id: string;
  key: string;
  value: string;
  description: string | null;
}

interface AuditRow {
  id: string;
  action: string;
  entity: string;
  details: string | null;
  createdAt: string;
  user?: { fullName: string } | null;
}

export default function AdminSettingsPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [settings, setSettings] = useState<SettingRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);

  const load = () => {
    fetch("/api/admin/users")
      .then((r) => (r.ok ? r.json() : { users: [], auditLogs: [] }))
      .then((d) => {
        setUsers(d.users || []);
        setAuditLogs(d.auditLogs || []);
      });
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : { settings: [] }))
      .then((d) => setSettings(d.settings || []));
  };

  useEffect(() => {
    load();
  }, []);

  const updateSetting = async (key: string, value: string) => {
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    load();
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-[#1C3A79]">ผู้ใช้งาน, ตั้งค่าระบบ และ Audit Logs</h1>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <h2 className="font-bold text-lg text-[#1C3A79]">ตั้งค่าระบบ (System Settings)</h2>
        {settings.map((s) => (
          <div key={s.id} className="grid sm:grid-cols-3 gap-3 items-center text-xs">
            <div className="font-medium text-slate-700">{s.description || s.key}</div>
            <input
              type="text"
              defaultValue={s.value}
              onBlur={(e) => {
                if (e.target.value !== s.value) updateSetting(s.key, e.target.value);
              }}
              className="sm:col-span-2 border border-slate-300 rounded-lg px-3 py-2"
            />
          </div>
        ))}
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <h2 className="font-bold text-lg text-[#1C3A79]">บัญชีผู้ใช้งานและบทบาท (RBAC)</h2>
        <div className="space-y-2">
          {users.map((u) => (
            <div key={u.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-[#1C3A79]">{u.fullName}</div>
                <div className="text-slate-500">{u.email}</div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-blue-100 text-[#1C3A79] font-semibold">
                {u.role.code}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <h2 className="font-bold text-lg text-[#1C3A79]">Audit Logs ล่าสุด</h2>
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {auditLogs.map((a) => (
            <div key={a.id} className="text-xs border-b border-slate-100 pb-2 flex justify-between">
              <span>
                <strong>{a.action}</strong> ({a.entity}) {a.details ? `- ${a.details}` : ""}
              </span>
              <span className="text-slate-400">{a.user?.fullName || "Guest/System"}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
