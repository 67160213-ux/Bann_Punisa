"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface PaymentRow {
  id: string;
  paymentNumber: string;
  amount: number;
  method: string;
  status: string;
  slipUrl: string | null;
  transactionRef: string | null;
  booking?: { bookingNumber: string; guestName: string } | null;
  receipt?: { receiptNumber: string } | null;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);

  const load = () => {
    fetch("/api/payments").then((r) => r.json()).then((d) => setPayments(d.payments || []));
  };

  useEffect(() => {
    load();
  }, []);

  const verify = async (id: string, action: "APPROVE" | "REJECT") => {
    await fetch(`/api/payments/${id}/verify`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#1C3A79]">การเงินและตรวจสอบหลักฐานการชำระเงิน</h1>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">เลขที่ชำระเงิน</th>
              <th className="px-4 py-3">การจอง / ผู้ชำระ</th>
              <th className="px-4 py-3">ช่องทาง</th>
              <th className="px-4 py-3">ยอดเงิน</th>
              <th className="px-4 py-3">สถานะ</th>
              <th className="px-4 py-3 text-right">ตรวจสอบ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-semibold text-[#1C3A79]">
                  {p.paymentNumber}
                  {p.receipt && <div className="text-[11px] text-emerald-700">{p.receipt.receiptNumber}</div>}
                </td>
                <td className="px-4 py-3 text-xs">
                  {p.booking ? `${p.booking.bookingNumber} (${p.booking.guestName})` : "-"}
                </td>
                <td className="px-4 py-3 text-xs">
                  {p.method}
                  {p.slipUrl && (
                    <div>
                      <a href={p.slipUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline">
                        ดูสลิป
                      </a>
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 font-semibold">{formatCurrency(p.amount)}</td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 font-semibold">{p.status}</span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  {p.status === "SUBMITTED" || p.status === "PENDING" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => verify(p.id, "APPROVE")}
                        className="inline-flex items-center gap-1 text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> อนุมัติ
                      </button>
                      <button
                        type="button"
                        onClick={() => verify(p.id, "REJECT")}
                        className="inline-flex items-center gap-1 text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg"
                      >
                        <XCircle className="w-3.5 h-3.5" /> ปฏิเสธ
                      </button>
                    </>
                  ) : (
                    <span className="text-xs text-slate-400">ดำเนินการแล้ว</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
