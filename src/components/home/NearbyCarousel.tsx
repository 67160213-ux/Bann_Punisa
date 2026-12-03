"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ATTRACTIONS = [
  { src: "/images/punisa/nearby-1.jpg", caption: "วัดแสนสุขสุทธิวราราม & แหล่งท่องเที่ยวบางแสน" },
  { src: "/images/punisa/nearby-2.jpg", caption: "ชายหาดบางแสน & แหลมแท่น" },
  { src: "/images/punisa/nearby-3.jpg", caption: "จุดชมวิวเขาสามมุข" },
  { src: "/images/punisa/nearby-4.jpg", caption: "ตลาดหนองมน & แหล่งของฝากชลบุรี" },
];

export function NearbyCarousel() {
  const [idx, setIdx] = useState(0);

  return (
    <div className="relative max-w-4xl mx-auto rounded-2xl overflow-hidden shadow-md border border-slate-200 bg-slate-100">
      <div className="relative h-64 sm:h-96 w-full">
        <Image
          src={ATTRACTIONS[idx].src}
          alt={ATTRACTIONS[idx].caption}
          fill
          className="object-cover transition-all duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end justify-between p-5">
          <span className="text-white font-semibold text-sm sm:text-base">{ATTRACTIONS[idx].caption}</span>
          <div className="flex gap-1.5">
            {ATTRACTIONS.map((a, i) => (
              <button
                key={a.src}
                type="button"
                aria-label={a.caption}
                onClick={() => setIdx(i)}
                className={`w-2.5 h-2.5 rounded-full transition ${i === idx ? "bg-white scale-110" : "bg-white/50"}`}
              />
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-label="Previous place"
        onClick={() => setIdx((idx - 1 + ATTRACTIONS.length) % ATTRACTIONS.length)}
        className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full transition"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        aria-label="Next place"
        onClick={() => setIdx((idx + 1) % ATTRACTIONS.length)}
        className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full transition"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
