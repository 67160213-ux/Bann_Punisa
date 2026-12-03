import React from "react";
import { PropertyType } from "@prisma/client";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PropertyCard } from "@/components/property/PropertyCard";

export const dynamic = "force-dynamic";

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; rentalType?: string; propertyType?: string; maxPrice?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim();
  const rentalType = sp.rentalType;
  const propertyType = sp.propertyType as PropertyType | undefined;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : undefined;

  const properties = await prisma.property.findMany({
    where: {
      deletedAt: null,
      isPublished: true,
      ...(propertyType ? { propertyType } : {}),
      ...(rentalType === "DAILY" ? { supportsDaily: true } : {}),
      ...(rentalType === "MONTHLY" ? { supportsMonthly: true } : {}),
      ...(q
        ? {
            OR: [
              { nameTh: { contains: q, mode: "insensitive" } },
              { nameEn: { contains: q, mode: "insensitive" } },
              { address: { contains: q, mode: "insensitive" } },
              { tagline: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(maxPrice
        ? {
            OR: [{ minPriceMonthly: { lte: maxPrice } }, { minPriceDaily: { lte: maxPrice } }],
          }
        : {}),
    },
    include: { _count: { select: { rooms: true } } },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#1C3A79]">โครงการที่พักในเครือภูณิศา เรสซิเดนท์</h1>
        <p className="text-slate-600 text-sm mt-1">
          ค้นหาและเปรียบเทียบหอพัก อพาร์ทเม้นท์ คอนโด และทาวน์เฮาส์ใกล้มหาวิทยาลัยบูรพา
        </p>
      </div>

      {/* Filter Bar */}
      <form
        method="GET"
        className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
      >
        <input
          type="text"
          name="q"
          defaultValue={q || ""}
          placeholder="ค้นหาชื่อโครงการ ทำเล..."
          className="bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-[#1C3A79]"
        />
        <select
          name="rentalType"
          defaultValue={rentalType || ""}
          className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">ทุกประเภทการเช่า</option>
          <option value="MONTHLY">รายเดือน</option>
          <option value="DAILY">รายวัน</option>
        </select>
        <select
          name="propertyType"
          defaultValue={propertyType || ""}
          className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">ทุกประเภทอาคาร</option>
          <option value="FEMALE_DORM">หอพักหญิง</option>
          <option value="MIXED_DORM">หอพักชาย/หญิง</option>
          <option value="APARTMENT">อพาร์ทเม้นท์</option>
          <option value="CONDO">คอนโดมิเนียม</option>
          <option value="TOWNHOUSE">ทาวน์เฮาส์</option>
        </select>
        <select
          name="maxPrice"
          defaultValue={maxPrice ? String(maxPrice) : ""}
          className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">งบประมาณทั้งหมด</option>
          <option value="3500">ไม่เกิน 3,500 บาท</option>
          <option value="4500">ไม่เกิน 4,500 บาท</option>
          <option value="6000">ไม่เกิน 6,000 บาท</option>
          <option value="10000">ไม่เกิน 10,000 บาท</option>
        </select>
        <button
          type="submit"
          className="bg-[#1C3A79] hover:bg-[#073763] text-white font-semibold rounded-lg px-4 py-2 text-sm flex items-center justify-center gap-2 transition"
        >
          <Search className="w-4 h-4" />
          <span>กรองผลลัพธ์</span>
        </button>
      </form>

      {properties.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-200">
          <p className="text-slate-600 font-medium">ไม่พบโครงการที่ตรงกับเงื่อนไขการค้นหา</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}
    </div>
  );
}
