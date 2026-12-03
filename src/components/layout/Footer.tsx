import React from "react";
import Link from "next/link";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#073763] text-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-lg bg-white text-[#1C3A79] font-bold flex items-center justify-center text-lg">
              P
            </div>
            <div>
              <h3 className="font-bold text-white text-base">PUNISA RESIDENT</h3>
              <p className="text-xs text-blue-200">ภูณิศา เรสซิเดนท์ บางแสน</p>
            </div>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            ศูนย์รวมหอพัก อพาร์ทเม้นท์ คอนโด และทาวน์เฮาส์มาตรฐานกระทรวง พม.
            ใกล้มหาวิทยาลัยบูรพา บางแสน จ.ชลบุรี สะอาด ปลอดภัย เป็นกันเอง
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">โครงการในเครือ</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/properties/greenplace" className="hover:text-white transition">กรีนเพลส อพาร์ทเม้นท์ (หอพักหญิง)</Link></li>
            <li><Link href="/properties/baanpunisa" className="hover:text-white transition">บ้านภูณิศา (หอพักชาย/หญิง)</Link></li>
            <li><Link href="/properties/punisavilla" className="hover:text-white transition">ภูณิศาวิลล่า (หอพักหญิง)</Link></li>
            <li><Link href="/properties/onesaensuk" className="hover:text-white transition">วันแสนสุข (รายวัน/รายเดือน)</Link></li>
            <li><Link href="/properties/the-beach-bangsaen" className="hover:text-white transition">เดอะบีช บางแสน คอนโด</Link></li>
            <li><Link href="/properties/punisa-town" className="hover:text-white transition">ภูณิศาทาวน์ (ทาวน์เฮาส์)</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">บริการและนโยบาย</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/booking" className="hover:text-white transition">จองห้องพักออนไลน์</Link></li>
            <li><Link href="/customer" className="hover:text-white transition">ระบบสมาชิก / แจ้งซ่อม</Link></li>
            <li><Link href="/reviews" className="hover:text-white transition">รีวิวจากผู้พักจริง</Link></li>
            <li><Link href="/faq" className="hover:text-white transition">คำถามที่พบบ่อย (FAQ)</Link></li>
            <li><Link href="/legal/privacy-policy" className="hover:text-white transition">นโยบายความเป็นส่วนตัว</Link></li>
            <li><Link href="/legal/booking-policy" className="hover:text-white transition">นโยบายการจอง & ยกเลิก</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-4">ติดต่อสำนักงานใหญ่</h4>
          <ul className="space-y-2.5 text-sm">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-0.5 text-blue-300 shrink-0" />
              <span>108/7-8 ซ.คอนโดเคียงมอ ถ.มาบมะยม ต.แสนสุข อ.เมือง จ.ชลบุรี 20130</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-blue-300 shrink-0" />
              <span>038-395-160, 081-910-2002, 086-324-1177</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-300 shrink-0" />
              <span>office.punisa@gmail.com</span>
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-blue-300 shrink-0" />
              <span>Line: @baanpunisa | @one85 (วันแสนสุข)</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Punisa Resident (ภูณิศา เรสซิเดนท์). All rights reserved.
      </div>
    </footer>
  );
}
