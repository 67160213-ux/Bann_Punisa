"use client";

import React, { useEffect, useState } from "react";

interface ReviewRow {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  property: { nameTh: string };
}

interface FaqRow {
  id: string;
  question: string;
  answer: string;
}

interface InquiryRow {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
}

export default function AdminContentPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const loadAll = () => {
    fetch("/api/reviews?all=true").then((r) => r.json()).then((d) => setReviews(d.reviews || []));
    fetch("/api/faqs?all=true").then((r) => r.json()).then((d) => setFaqs(d.faqs || []));
    fetch("/api/contact").then((r) => r.json()).then((d) => setInquiries(d.inquiries || []));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleReview = async (r: ReviewRow) => {
    await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: r.id, isApproved: !r.isApproved }),
    });
    loadAll();
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, answer }),
    });
    setQuestion("");
    setAnswer("");
    loadAll();
  };

  const deleteFaq = async (id: string) => {
    await fetch(`/api/faqs?id=${id}`, { method: "DELETE" });
    loadAll();
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-[#1C3A79]">จัดการรีวิว, FAQ และข้อความติดต่อ</h1>

      {/* Reviews */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <h2 className="font-bold text-lg text-[#1C3A79]">อนุมัติรีวิวผู้เข้าพัก</h2>
        {reviews.map((r) => (
          <div key={r.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between gap-4">
            <div className="text-xs">
              <div className="font-bold text-[#1C3A79]">{r.reviewerName} ({r.property.nameTh}) • {r.rating} ดาว</div>
              <p className="text-slate-600">{r.comment}</p>
            </div>
            <button
              type="button"
              onClick={() => toggleReview(r)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium ${r.isApproved ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"}`}
            >
              {r.isApproved ? "อนุมัติแล้ว (คลิกเพื่อซ่อน)" : "รออนุมัติ (คลิกเพื่อแสดง)"}
            </button>
          </div>
        ))}
      </section>

      {/* FAQs */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="font-bold text-lg text-[#1C3A79]">จัดการคำถามที่พบบ่อย (FAQ)</h2>
        <form onSubmit={addFaq} className="grid sm:grid-cols-3 gap-3">
          <input type="text" placeholder="คำถาม" value={question} onChange={(e) => setQuestion(e.target.value)} required className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <input type="text" placeholder="คำตอบ" value={answer} onChange={(e) => setAnswer(e.target.value)} required className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          <button type="submit" className="bg-[#1C3A79] text-white rounded-lg text-sm font-semibold">+ เพิ่ม FAQ</button>
        </form>
        <div className="space-y-2">
          {faqs.map((f) => (
            <div key={f.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-[#1C3A79]">{f.question}</div>
                <div className="text-slate-600">{f.answer}</div>
              </div>
              <button type="button" onClick={() => deleteFaq(f.id)} className="text-red-600 hover:underline">ลบ</button>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Inquiries */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <h2 className="font-bold text-lg text-[#1C3A79]">ข้อความติดต่อและนัดหมายเข้าชม</h2>
        {inquiries.length === 0 ? (
          <p className="text-xs text-slate-500">ยังไม่มีข้อความติดต่อ</p>
        ) : (
          inquiries.map((inq) => (
            <div key={inq.id} className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
              <div className="font-bold text-[#1C3A79]">{inq.subject} — {inq.name} ({inq.phone})</div>
              <p className="text-slate-600">{inq.message}</p>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
