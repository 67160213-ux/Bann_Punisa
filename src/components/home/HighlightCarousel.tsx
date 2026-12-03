"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const HIGHLIGHTS = [
  {
    title: "ใกล้แหล่งช้อปปิ้ง",
    lines: [
      "หอพักฯ ใกล้โซน 3+ มีร้านสะดวกซื้อ 7-11 , มินิบิ๊กซี",
      "แหล่งตลาดของกินอร่อย และของฝากชื่อดัง",
      "ข้าวหลามแม่นิยม (ตำนานข้าวหลามหนองมน)",
      "หอยจ๊อแม่วรรณา ตลาดนัดหาดวอน",
      "อุดมสมบูรณ์กับข้าว อาหารสด-อาหารทะเลมากมาย",
    ],
  },
  {
    title: "พักที่นี่แล้วไม่ผิดหวัง",
    lines: [
      "พนักงานทุกคน ดูแลเอาใจใส่ดี อำนวยความสะดวกต่างๆ",
      "แก่ลูกค้าที่เข้ามาพักกับเรา ห้องพักของเราทุกห้อง",
      "มีโต๊ะทำงานแสนสะดวกสบาย มีฟรีอินเตอร์เน็ตคุณภาพสูง",
      "หอพักสะอาด ร่มรื่น สงบ ที่จอดรถสะดวกสบาย",
    ],
  },
  {
    title: "เดินทางสะดวก",
    lines: [
      "หอพักฯ ที่ตั้งใกล้ประตูหลังม.บูรพา",
      "ใช้เวลาเดินทางไปมหาวิทยาลัยไม่เกิน 5 นาที",
      "มีวินมอเตอร์ไซด์ให้บริการด้านหน้าหอพัก",
      "และที่สำคัญใกล้ คณะวิทยาการจัดการ คณะวิศวะ",
      "สวนนันทนาการ นักศึกษาสามารถเดินไปเรียนได้",
    ],
  },
  {
    title: "พร้อมดูแลแบบ New Normal",
    lines: [
      "มีจุดคัดกรอง ตรวจเช็คอุณหภูมิ",
      "เจลแอลกอฮอล์สำหรับล้างมือ",
      "พนักงานที่ให้บริการสวมหน้ากากอนามัยตลอดเวลา",
    ],
  },
  {
    title: "ระบบรักษาความปลอดภัย",
    lines: [
      "มีระบบ Finger Scan , คีย์การ์ด (เฉพาะหอพักหญิง)",
      "ระบบกล้องวงจรทั่วถึงทุกชั้นและบริเวณโดยรอบลานจอดรถ",
      "** มีพนักงานประจำตึก/เจ้าหน้าที่รักษาความปลอดภัยตลอด 24 ชม.",
    ],
  },
  {
    title: "Admin ดูแลเข้าถึงง่าย",
    lines: [
      "มีช่องทางให้บริการแบบใกล้ชิดและส่วนตัว",
      "(Line Official) อาทิ แจ้งรับจดหมายและพัสดุ,",
      "ออกใบแจ้งหนี้และใบเสร็จ, รับแจ้งงานซ่อม-ปัญหาอื่นๆ",
    ],
  },
];

export function HighlightCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % HIGHLIGHTS.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const current = HIGHLIGHTS[index];

  return (
    <section className="bg-[#F4F6F9] border-y border-slate-200 py-14 relative">
      <div className="max-w-4xl mx-auto px-10 text-center">
        <button
          type="button"
          aria-label="Previous highlight"
          onClick={() => setIndex((index - 1 + HIGHLIGHTS.length) % HIGHLIGHTS.length)}
          className="absolute left-3 sm:left-8 top-1/2 -translate-y-1/2 p-2 rounded-full text-slate-400 hover:text-[#1C3A79] hover:bg-white transition"
        >
          <ChevronLeft className="w-7 h-7" />
        </button>

        <h2 className="text-2xl sm:text-3xl font-bold text-[#073763] mb-4">{current.title}</h2>
        <div className="relative inline-block max-w-2xl mx-auto px-8">
          <span className="absolute left-0 -top-2 text-4xl font-serif text-[#4468AF]/40 select-none">
            &ldquo;
          </span>
          <div className="text-sm sm:text-base text-slate-600 leading-relaxed space-y-0.5">
            {current.lines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
          <span className="absolute right-0 -bottom-4 text-4xl font-serif text-[#4468AF]/40 select-none">
            &rdquo;
          </span>
        </div>

        <div className="flex items-center justify-center gap-2 mt-7">
          {HIGHLIGHTS.map((h, i) => (
            <button
              key={h.title}
              type="button"
              aria-label={h.title}
              onClick={() => setIndex(i)}
              className={`h-2.5 rounded-full transition-all ${
                i === index ? "w-6 bg-[#1C3A79]" : "w-2.5 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          aria-label="Next highlight"
          onClick={() => setIndex((index + 1) % HIGHLIGHTS.length)}
          className="absolute right-3 sm:right-8 top-1/2 -translate-y-1/2 p-2 rounded-full text-slate-400 hover:text-[#1C3A79] hover:bg-white transition"
        >
          <ChevronRight className="w-7 h-7" />
        </button>
      </div>
    </section>
  );
}
