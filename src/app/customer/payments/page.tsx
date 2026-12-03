"use client";

import React, { useEffect, useState } from "react";
import { Upload, Receipt } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface PaymentItem {
  id: string;
  paymentNumber: string;
  amount: number;
  method: string;
  status: string;
  slipUrl: string | null;
  booking?: { id: string; bookingNumber: string; property: { nameTh: string } } | null;
  receipt?: { receiptNumber: string } | null;
}

interface BookingOption {
  id: string;
  bookingNumber: string;
  totalAmount: number;
  status: string;
}

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [bookings, setBookings] = useState<BookingOption[]>([]);
  const [bookingId, setBookingId] = useState("");
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<"BANK_TRANSFER" | "PROMPTPAY_QR">("BANK_TRANSFER");
  const [slipUrl, setSlipUrl] = useState("");
  const [msg, setMsg] = useState("");

  const loadData = () => {
    fetch("/api/payments").then((r) => r.json()).then((d) => setPayments(d.payments || []));
    fetch("/api/bookings")
      .then((r) => r.json())
      .then((d) => {
        const list: BookingOption[] = (d.bookings || []).filter(
          (b: BookingOption) => b.status === "AWAITING_PAYMENT" || b.status === "PENDING"
        );
        setBookings(list);
        if (list[0]) {
          setBookingId(list[0].id);
          setAmount(list[0].totalAmount);
        }
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUploadSlip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "slips");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) setSlipUrl(data.url);
    else setMsg(data.error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: bookingId || undefined, amount, method, slipUrl: slipUrl || undefined }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg("ส่งหลักฐานการชำระเงินเรียบร้อยแล้ว รอเจ้าหน้าที่ตรวจสอบ");
      setSlipUrl("");
      loadData();
    } else {
      setMsg(data.error);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-[#1C3A79]">การชำระเงิน ใบแจ้งหนี้ และใบเสร็จ</h1>

      {bookings.length > 0 && (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 max-w-xl">
          <h2 className="font-bold text-[#1C3A79] flex items-center gap-2">
            <Upload className="w-4 h-4" /> อัปโหลดสลิปแจ้งชำระเงิน
          </h2>
          <select
            value={bookingId}
            onChange={(e) => {
              setBookingId(e.target.value);
              const found = bookings.find((b) => b.id === e.target.value);
              if (found) setAmount(found.totalAmount);
            }}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.bookingNumber} — {formatCurrency(b.totalAmount)}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              required
            />
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as "BANK_TRANSFER" | "PROMPTPAY_QR")}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="BANK_TRANSFER">โอนผ่านธนาคาร</option>
              <option value="PROMPTPAY_QR">PromptPay QR</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">แนบรูปสลิป (JPG/PNG/PDF ไม่เกิน 5MB)</label>
            <input type="file" accept="image/*,.pdf" onChange={handleUploadSlip} className="text-xs" />
            {slipUrl && <div className="text-xs text-emerald-700 mt-1">อัปโหลดแล้ว: {slipUrl}</div>}
          </div>
          {msg && <div className="text-xs bg-blue-50 text-[#1C3A79] p-3 rounded-lg">{msg}</div>}
          <button type="submit" className="bg-[#1C3A79] text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
            ส่งหลักฐานการชำระเงิน
          </button>
        </form>
      )}

      <div className="space-y-3">
        <h2 className="font-bold text-[#1C3A79]">ประวัติการชำระเงิน</h2>
        {payments.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
            ยังไม่มีรายการชำระเงิน
          </div>
        ) : (
          payments.map((p) => (
            <div key={p.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm text-[#1C3A79]">{p.paymentNumber}</div>
                <div className="text-xs text-slate-500">
                  {p.booking ? `${p.booking.bookingNumber} (${p.booking.property.nameTh})` : "ชำระค่าบริการ"} • {p.method}
                </div>
                {p.receipt && (
                  <div className="text-xs text-emerald-700 flex items-center gap-1 mt-1">
                    <Receipt className="w-3.5 h-3.5" /> ใบเสร็จเลขที่ {p.receipt.receiptNumber}
                  </div>
                )}
              </div>
              <div className="text-right">
                <div className="font-bold text-[#1C3A79]">{formatCurrency(p.amount)}</div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 font-semibold">{p.status}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
