import React from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, ArrowRight, CheckCircle2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface PropertyCardProps {
  property: {
    id: string;
    slug: string;
    nameTh: string;
    nameEn: string;
    propertyType: string;
    tagline: string | null;
    address: string;
    coverImage: string | null;
    supportsDaily: boolean;
    supportsMonthly: boolean;
    minPriceDaily: number | null;
    minPriceMonthly: number | null;
    _count?: { rooms: number };
  };
}

const PROPERTY_TYPE_LABELS: Record<string, string> = {
  FEMALE_DORM: "หอพักหญิง",
  MALE_DORM: "หอพักชาย",
  MIXED_DORM: "หอพักชาย/หญิง",
  APARTMENT: "อพาร์ทเม้นท์",
  CONDO: "คอนโดมิเนียม",
  TOWNHOUSE: "ทาวน์เฮาส์",
};

export function PropertyCard({ property }: PropertyCardProps) {
  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
      <div className="relative h-52 w-full bg-slate-100 overflow-hidden">
        <Image
          src={
            property.coverImage ||
            "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80"
          }
          alt={property.nameTh}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="bg-[#1C3A79]/90 text-white text-xs font-medium px-2.5 py-1 rounded-full">
            {PROPERTY_TYPE_LABELS[property.propertyType] || property.propertyType}
          </span>
          {property.supportsDaily && (
            <span className="bg-emerald-600/90 text-white text-xs font-medium px-2.5 py-1 rounded-full">
              รายวัน
            </span>
          )}
          {property.supportsMonthly && (
            <span className="bg-blue-600/90 text-white text-xs font-medium px-2.5 py-1 rounded-full">
              รายเดือน
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="mb-2">
          <h3 className="text-lg font-bold text-[#1C3A79]">{property.nameTh}</h3>
          <p className="text-xs text-slate-400 font-medium">{property.nameEn}</p>
        </div>

        <p className="text-sm text-slate-600 line-clamp-2 mb-3">
          {property.tagline || property.address}
        </p>

        <div className="flex items-start gap-1.5 text-xs text-slate-500 mb-4">
          <MapPin className="w-3.5 h-3.5 text-[#4468AF] shrink-0 mt-0.5" />
          <span className="line-clamp-1">{property.address}</span>
        </div>

        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            {property.minPriceMonthly && (
              <div className="text-sm font-bold text-[#1C3A79]">
                {formatCurrency(property.minPriceMonthly)}
                <span className="text-xs font-normal text-slate-500"> / เดือน</span>
              </div>
            )}
            {property.minPriceDaily && (
              <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                รายวันเริ่มต้น {formatCurrency(property.minPriceDaily)}/คืน
              </div>
            )}
          </div>

          <Link
            href={`/properties/${property.slug}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1C3A79] hover:text-[#4468AF] bg-blue-50 hover:bg-blue-100 px-3.5 py-2 rounded-lg transition"
          >
            <span>ดูรายละเอียด</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
