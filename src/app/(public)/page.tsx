import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  ShieldCheck,
  Wifi,
  Camera,
  Car,
  Wind,
  KeyRound,
  MapPin,
  Star,
  Phone,
  CalendarCheck,
  ArrowRight,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PropertyCard } from "@/components/property/PropertyCard";
import { HighlightCarousel } from "@/components/home/HighlightCarousel";
import { NearbyCarousel } from "@/components/home/NearbyCarousel";

export const dynamic = "force-dynamic";

const BRAND_COLORS: Record<string, string> = {
  greenplace: "text-[#1B8A5A]",
  baanpunisa: "text-[#0284C7]",
  punisavilla: "text-[#DB2777]",
  onesaensuk: "text-[#EA580C]",
};

export default async function HomePage() {
  const [properties, reviews] = await Promise.all([
    prisma.property.findMany({
      where: { deletedAt: null, isPublished: true },
      include: { _count: { select: { rooms: true } } },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.review.findMany({
      where: { isApproved: true, deletedAt: null },
      include: { property: { select: { nameTh: true } } },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  const topThree = properties.filter((p) =>
    ["greenplace", "baanpunisa", "punisavilla"].includes(p.slug)
  );
  const featured = properties.filter((p) => p.isFeatured);

  return (
    <div>
      {/* 1. Real Bangsaen Seafront Hero Banner */}
      <section className="relative min-h-[460px] lg:min-h-[520px] flex items-center text-white overflow-hidden">
        <Image
          src="/images/punisa/hero-bangsaen.jpg"
          alt="หาดบางแสน - ภูณิศา เรสซิเดนท์"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#073763]/90 via-[#1C3A79]/75 to-[#073763]/45" />

        <div className="max-w-7xl mx-auto px-4 py-14 relative z-10 w-full grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-medium text-blue-100 border border-white/20">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>มาตรฐาน พ.ร.บ. หอพัก กระทรวง พม. • ใกล้ม.บูรพา 5 นาที</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold leading-tight drop-shadow-sm">
              Punisa Resident
              <span className="block text-2xl sm:text-3xl font-semibold text-blue-100 mt-1">
                ภูณิศา เรสซิเดนท์ บางแสน
              </span>
            </h1>

            <p className="text-slate-100 text-base sm:text-lg max-w-xl leading-relaxed">
              ศูนย์รวมหอพักหญิง หอพักชายแยกอาคาร อพาร์ทเม้นท์รายวัน-รายเดือน คอนโด และทาวน์เฮาส์
              สะอาด ร่มรื่น ปลอดภัย 24 ชม. ใกล้มหาวิทยาลัยบูรพาและหาดบางแสน
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 bg-white text-[#1C3A79] hover:bg-blue-50 font-semibold px-6 py-3 rounded-xl shadow-lg transition"
              >
                <CalendarCheck className="w-5 h-5" />
                <span>จองห้องพักออนไลน์</span>
              </Link>
              <Link
                href="/properties"
                className="inline-flex items-center gap-2 bg-[#1C3A79]/70 hover:bg-[#1C3A79] backdrop-blur-sm text-white font-medium px-6 py-3 rounded-xl border border-white/30 transition"
              >
                <span>ดูที่พักในเครือ ({properties.length})</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Floating Quick Search Widget */}
          <div className="lg:col-span-5">
            <form
              action="/properties"
              method="GET"
              className="bg-white/95 backdrop-blur-md text-[#21333F] rounded-2xl p-6 shadow-2xl border border-white/50 space-y-4"
            >
              <h2 className="text-lg font-bold text-[#1C3A79] flex items-center gap-2">
                <Search className="w-5 h-5" />
                <span>ค้นหาห้องพักและเช็กห้องว่าง</span>
              </h2>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  ชื่อโครงการ / ทำเล
                </label>
                <input
                  type="text"
                  name="q"
                  placeholder="กรีนเพลส, บ้านภูณิศา, วันแสนสุข..."
                  className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#1C3A79]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">ประเภท</label>
                  <select
                    name="rentalType"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
                  >
                    <option value="">ทั้งหมด</option>
                    <option value="MONTHLY">รายเดือน</option>
                    <option value="DAILY">รายวัน</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">งบไม่เกิน</label>
                  <select
                    name="maxPrice"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
                  >
                    <option value="">ไม่จำกัด</option>
                    <option value="3500">3,500 บาท</option>
                    <option value="4500">4,500 บาท</option>
                    <option value="6000">6,000 บาท</option>
                    <option value="10000">10,000 บาท</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-[#1C3A79] hover:bg-[#073763] text-white font-semibold py-3 rounded-xl shadow transition flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4" />
                <span>ค้นหาห้องพักทันที</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 2. Authentic Punisa Introduction Block */}
      <section className="py-14 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#073763]">ภูณิศา เรสซิเดนท์</h2>
            <p className="text-base font-semibold text-[#1C3A79]">(Punisa Resident)</p>
          </div>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            เป็นโครงการหอพัก เพื่อนักเรียน และ นักศึกษา ซึ่งมีแยกอาคารหอพักชาย และอาคารหอพักหญิง
            ตามที่กฎหมายกำหนด (พระราชบัญญัติหอพัก พ.ศ. ๒๕๕๘) และได้รับการรับรองจากกระทรวงพัฒนาสังคมและความมั่นคงของมนุษย์
            เดินทางสะดวก ใช้เวลาไม่เกิน 5 นาทีถึงมหาวิทยาลัยบูรพา ใกล้แหล่งชุมชนและตลาดนัด
          </p>
          <div className="grid sm:grid-cols-3 gap-4 text-left pt-2">
            <div className="bg-[#F4F6F9] p-4 rounded-xl border border-slate-200/80">
              <div className="font-bold text-sm text-[#1C3A79]">1. ห้องพักเดี่ยว 1 ห้องนอน</div>
              <p className="text-xs text-slate-600 mt-1">พื้นที่ใช้สอยตั้งแต่ 25.2 – 34 ตารางเมตร</p>
            </div>
            <div className="bg-[#F4F6F9] p-4 rounded-xl border border-slate-200/80">
              <div className="font-bold text-sm text-[#1C3A79]">2. ห้องพักคู่ (1 นอน 1 นั่งเล่น)</div>
              <p className="text-xs text-slate-600 mt-1">แบ่งสัดส่วนเป็นส่วนตัว พื้นที่ 35.52 – 40 ตร.ม.</p>
            </div>
            <div className="bg-[#F4F6F9] p-4 rounded-xl border border-slate-200/80">
              <div className="font-bold text-sm text-[#1C3A79]">3. บ้านทาวน์เฮาส์ 18 ตร.ว.</div>
              <p className="text-xs text-slate-600 mt-1">2 ห้องนอน 2 ห้องน้ำ มิเตอร์น้ำ-ไฟหลวง</p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            นอกจากนี้ยังมีบริการที่พักอีก 2 แห่ง ได้แก่{" "}
            <Link href="/properties/baan-fahkram" className="text-orange-600 font-semibold hover:underline">
              บ้านฟ้าคราม (หอพักรวม)
            </Link>{" "}
            และ{" "}
            <Link href="/properties/punisa-town" className="text-orange-600 font-semibold hover:underline">
              ภูณิศาทาวน์ (ทาวน์เฮาส์)
            </Link>
          </p>

          <div className="pt-2 flex items-center justify-center gap-3">
            <a
              href="https://lin.ee/k7Povog"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#06C755] hover:bg-[#05b34c] text-white font-semibold px-5 py-2.5 rounded-xl text-sm shadow-sm transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>LINE Official</span>
            </a>
            <a
              href="https://www.facebook.com/Tati0099/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#1877F2] hover:bg-[#166fe5] text-white font-semibold px-5 py-2.5 rounded-xl text-sm shadow-sm transition"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Facebook</span>
            </a>
          </div>
        </div>
      </section>

      {/* 3. Interactive Highlight Carousel (6 slides from original site) */}
      <HighlightCarousel />

      {/* 4. Signature 3-Column Real Building Photos */}
      <section className="py-14 max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {topThree.map((p) => (
            <Link
              key={p.id}
              href={`/properties/${p.slug}`}
              className="group block bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200"
            >
              <div className="relative h-56 w-full bg-slate-100 overflow-hidden">
                <Image
                  src={p.coverImage || "/images/punisa/greenplace.jpg"}
                  alt={p.nameTh}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="py-4 px-4 text-center">
                <h3 className={`text-lg font-bold ${BRAND_COLORS[p.slug] || "text-[#1C3A79]"}`}>
                  {p.nameTh.replace(" อพาร์ทเม้นท์", "")} {p.nameEn.replace(" Apartment", "").toUpperCase()}
                </h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-1">{p.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Featured Properties Grid + Filter Pills */}
      <section className="py-14 bg-[#F4F6F9] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#4468AF]">
                OUR RESIDENCES
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1C3A79] mt-1">
                โครงการที่พักทั้งหมดในเครือภูณิศา
              </h2>
            </div>
            <Link
              href="/properties"
              className="text-sm font-semibold text-[#1C3A79] hover:text-[#4468AF] flex items-center gap-1"
            >
              <span>ค้นหาและเปรียบเทียบทั้งหมด</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {[
              { label: "ทั้งหมด", href: "/properties", active: true },
              { label: "หอพักหญิง", href: "/properties?propertyType=FEMALE_DORM" },
              { label: "หอพักชาย/หญิง", href: "/properties?propertyType=MIXED_DORM" },
              { label: "ห้องพักรายวัน", href: "/properties?rentalType=DAILY" },
              { label: "ห้องพักรายเดือน", href: "/properties?rentalType=MONTHLY" },
              { label: "ทาวน์เฮาส์", href: "/properties?propertyType=TOWNHOUSE" },
            ].map((pill) => (
              <Link
                key={pill.label}
                href={pill.href}
                className={`px-4 py-1.5 rounded-full text-xs font-medium border transition ${
                  pill.active
                    ? "bg-[#1C3A79] text-white border-[#1C3A79]"
                    : "bg-white text-slate-600 border-slate-200 hover:border-[#4468AF] hover:text-[#1C3A79]"
                }`}
              >
                {pill.label}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Nearby Attractions Carousel (Real Photos) */}
      <section className="py-16 max-w-7xl mx-auto px-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#073763] text-center mb-8">
          สถานที่ท่องเที่ยวใกล้เคียง
        </h2>
        <NearbyCarousel />
      </section>

      {/* 7. Facilities Strip */}
      <section className="py-12 bg-[#1C3A79] text-white">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
          {[
            { icon: Wind, label: "เครื่องปรับอากาศ" },
            { icon: Wifi, label: "Wi-Fi & LAN" },
            { icon: KeyRound, label: "Key Card / สแกนนิ้ว" },
            { icon: Camera, label: "CCTV 24 ชม." },
            { icon: ShieldCheck, label: "รปภ. & แม่บ้าน" },
            { icon: Car, label: "ที่จอดรถสะดวก" },
          ].map((f) => (
            <div key={f.label} className="bg-white/10 rounded-xl p-4 flex flex-col items-center gap-2">
              <f.icon className="w-6 h-6 text-blue-200" />
              <span className="text-xs font-medium">{f.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Customer Reviews */}
      <section className="py-14 bg-[#F4F6F9]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#073763]">REVIEW จากผู้พักจริง</h2>
            <Link href="/reviews" className="text-sm font-semibold text-[#1C3A79] hover:underline">
              ดูรีวิวทั้งหมด / เขียนรีวิว →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((r) => (
              <div key={r.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-1 text-amber-400 mb-3">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed mb-4">&ldquo;{r.comment}&rdquo;</p>
                <div className="text-xs font-semibold text-[#1C3A79]">{r.reviewerName}</div>
                <div className="text-xs text-slate-400">{r.property.nameTh}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. 4-Column Google Maps Grid (Matching Original Website) */}
      <section className="py-16 max-w-7xl mx-auto px-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#073763] mb-8 text-center">
          Google Map ที่พักในเครือ ฯ
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {properties
            .filter((p) => p.mapEmbedUrl)
            .slice(0, 4)
            .map((p) => (
              <div key={p.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="py-3 px-3 text-center border-b border-slate-100">
                  <div className={`font-bold text-base ${BRAND_COLORS[p.slug] || "text-[#1C3A79]"}`}>
                    {p.nameTh.replace(" อพาร์ทเม้นท์", "")}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500 uppercase flex items-center justify-center gap-1">
                    <MapPin className="w-3 h-3" /> {p.nameEn.replace(" Apartment", "")}
                  </div>
                </div>
                <iframe
                  src={p.mapEmbedUrl!}
                  width="100%"
                  height="230"
                  loading="lazy"
                  className="border-0 w-full"
                  title={`แผนที่ ${p.nameTh}`}
                />
              </div>
            ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">
            <h3 className="font-bold text-[#1C3A79] text-lg mb-1">
              หอพักบ้านภูณิศา , หอพักภูณิศาวิลล่า , กรีนเพลสอพาร์ทเม้นท์
            </h3>
            <p className="text-xs text-slate-600 mb-3">
              108/7-8 ซอยคอนโดเคียงมอ ถนนมาบมะยม ต.แสนสุข อ.เมือง จ.ชลบุรี 20130
            </p>
            <div className="flex flex-wrap gap-3 text-sm font-medium text-[#1C3A79]">
              <span className="flex items-center gap-1"><Phone className="w-4 h-4" /> 038-395-160, 081-910-2002, 086-324-1177</span>
              <span>• Line: @baanpunisa</span>
            </div>
          </div>
          <div className="bg-orange-50 border border-orange-100 rounded-2xl p-6">
            <h3 className="font-bold text-orange-900 text-lg mb-1">
              วันแสนสุข บางแสน & เดอะบีชบางแสน (รายวัน-รายเดือน)
            </h3>
            <p className="text-xs text-slate-600 mb-3">
              ถนนหลังวัดกลางดอน ต.แสนสุข อ.เมือง จ.ชลบุรี 20130
            </p>
            <div className="flex flex-wrap gap-3 text-sm font-medium text-orange-900">
              <span className="flex items-center gap-1"><Phone className="w-4 h-4" /> 038-110-038, 081-910-2002</span>
              <span>• Line: @one85</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
