"use client";

import React, { useEffect, useState } from "react";
import { Star, MessageSquarePlus } from "lucide-react";

interface ReviewItem {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  property: { id: string; nameTh: string };
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [properties, setProperties] = useState<{ id: string; nameTh: string }[]>([]);
  const [propertyId, setPropertyId] = useState("");
  const [reviewerName, setReviewerName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    fetch("/api/reviews").then((r) => r.json()).then((d) => setReviews(d.reviews || []));
    fetch("/api/properties")
      .then((r) => r.json())
      .then((d) => {
        setProperties(d.properties || []);
        if (d.properties?.[0]) setPropertyId(d.properties[0].id);
      });
  }, []);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ propertyId, reviewerName, rating, comment }),
    });
    const data = await res.json();
    if (res.ok) {
      setStatusMsg(data.message || "ส่งรีวิวสำเร็จ รอการอนุมัติจาก Admin");
      setReviewerName("");
      setComment("");
    } else {
      setStatusMsg(data.error || "เกิดข้อผิดพลาด");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 grid lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 space-y-4">
        <h1 className="text-3xl font-bold text-[#1C3A79] mb-4">รีวิวจากผู้พักจริง</h1>
        {reviews.map((r) => (
          <div key={r.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-[#1C3A79]">{r.reviewerName}</span>
              <span className="text-xs bg-blue-50 text-[#1C3A79] px-2.5 py-1 rounded-full">
                {r.property.nameTh}
              </span>
            </div>
            <div className="flex items-center gap-1 text-amber-400 mb-2">
              {Array.from({ length: r.rating }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-sm text-slate-700">{r.comment}</p>
          </div>
        ))}
      </div>

      <div className="lg:col-span-5">
        <form onSubmit={submitReview} className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-lg text-[#1C3A79] flex items-center gap-2">
            <MessageSquarePlus className="w-5 h-5" />
            <span>เขียนรีวิวที่พัก</span>
          </h2>
          <select
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
          >
            {properties.map((p) => (
              <option key={p.id} value={p.id}>{p.nameTh}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="ชื่อของคุณ"
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
            required
            className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
          >
            {[5, 4, 3, 2, 1].map((s) => (
              <option key={s} value={s}>{s} ดาว</option>
            ))}
          </select>
          <textarea
            rows={4}
            placeholder="แบ่งปันประสบการณ์การเข้าพัก..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
            className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          {statusMsg && <div className="text-xs font-medium text-[#1C3A79] bg-blue-50 p-3 rounded-lg">{statusMsg}</div>}
          <button
            type="submit"
            className="w-full bg-[#1C3A79] hover:bg-[#073763] text-white font-semibold py-3 rounded-xl transition"
          >
            ส่งรีวิว
          </button>
        </form>
      </div>
    </div>
  );
}
