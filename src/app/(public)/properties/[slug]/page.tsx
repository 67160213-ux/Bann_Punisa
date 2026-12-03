import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  MapPin,
  Phone,
  CalendarCheck,
  Users,
  Maximize2,
  Star,
  CheckCircle2,
  Eye,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  const property = await prisma.property.findFirst({
    where: {
      deletedAt: null,
      OR: [{ slug: decodedSlug }, { id: decodedSlug }],
    },
    include: {
      roomTypes: {
        where: { deletedAt: null },
        include: {
          rooms: {
            where: { deletedAt: null },
            include: { facilities: { include: { facility: true } } },
          },
        },
      },
      reviews: {
        where: { isApproved: true, deletedAt: null },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!property) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-12">
      {/* Header Banner */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 relative h-80 sm:h-96 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
          <Image
            src={
              property.coverImage ||
              "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80"
            }
            alt={property.nameTh}
            fill
            className="object-cover"
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="inline-block bg-blue-50 text-[#1C3A79] text-xs font-semibold px-3 py-1 rounded-full">
            {property.nameEn}
          </div>
          <h1 className="text-3xl font-bold text-[#1C3A79]">{property.nameTh}</h1>
          <p className="text-slate-600 text-sm leading-relaxed">{property.description}</p>

          <div className="space-y-2 text-sm text-slate-700 pt-2">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#4468AF] shrink-0 mt-1" />
              <span>{property.address}</span>
            </div>
            {property.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#4468AF]" />
                <span>{property.phone}</span>
              </div>
            )}
            {property.lineId && (
              <div className="text-xs text-slate-500">LINE Official: {property.lineId}</div>
            )}
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              href={`/booking?propertyId=${property.id}`}
              className="inline-flex items-center gap-2 bg-[#1C3A79] hover:bg-[#073763] text-white font-semibold px-6 py-3 rounded-xl shadow transition"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>จองห้องพักโครงการนี้</span>
            </Link>
            <Link
              href={`/contact?property=${encodeURIComponent(property.nameTh)}`}
              className="inline-flex items-center gap-2 border border-[#1C3A79] text-[#1C3A79] hover:bg-blue-50 font-semibold px-5 py-3 rounded-xl transition"
            >
              <Eye className="w-4 h-4" />
              <span>นัดหมายเข้าชมห้อง</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Room Types */}
      <section>
        <h2 className="text-2xl font-bold text-[#1C3A79] mb-6">ประเภทห้องพักและอัตราค่าเช่า</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {property.roomTypes.map((rt) => {
            const availCount = rt.rooms.filter((r) => r.status === "AVAILABLE").length;
            return (
              <div key={rt.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="font-bold text-lg text-[#1C3A79]">{rt.name}</h3>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      availCount > 0 ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    ว่าง {availCount} ห้อง
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-600 mb-4">
                  {rt.sizeSqm && (
                    <span className="flex items-center gap-1">
                      <Maximize2 className="w-3.5 h-3.5" /> {rt.sizeSqm} ตร.ม.
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> สูงสุด {rt.maxGuests} ท่าน
                  </span>
                </div>

                <div className="space-y-1 mb-4">
                  {rt.monthlyPrice && (
                    <div className="text-lg font-bold text-[#1C3A79]">
                      {formatCurrency(rt.monthlyPrice)}
                      <span className="text-xs font-normal text-slate-500"> / เดือน</span>
                    </div>
                  )}
                  {rt.dailyPrice && (
                    <div className="text-sm font-semibold text-emerald-700">
                      รายวัน {formatCurrency(rt.dailyPrice)} / คืน
                    </div>
                  )}
                  <div className="text-xs text-slate-500">
                    เงินประกัน/มัดจำ: {formatCurrency(rt.depositAmount)}
                  </div>
                </div>

                {rt.rooms[0]?.facilities && rt.rooms[0].facilities.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {rt.rooms[0].facilities.slice(0, 4).map((rf) => (
                      <span
                        key={rf.id}
                        className="inline-flex items-center gap-1 text-[11px] bg-slate-100 text-slate-700 px-2 py-1 rounded-md"
                      >
                        <CheckCircle2 className="w-3 h-3 text-[#4468AF]" />
                        {rf.facility.nameTh}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex gap-2">
                  <Link
                    href={`/booking?propertyId=${property.id}&roomTypeId=${rt.id}`}
                    className="flex-1 text-center bg-[#1C3A79] hover:bg-[#073763] text-white text-sm font-semibold py-2.5 rounded-xl transition"
                  >
                    จองห้องนี้
                  </Link>
                  {rt.rooms[0] && (
                    <Link
                      href={`/rooms/${rt.rooms[0].id}`}
                      className="px-3.5 py-2.5 border border-slate-300 hover:bg-slate-50 rounded-xl text-sm font-medium text-slate-700"
                    >
                      รายละเอียด
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Map */}
      {property.mapEmbedUrl && (
        <section>
          <h2 className="text-2xl font-bold text-[#1C3A79] mb-4">แผนที่ตั้งโครงการ</h2>
          <div className="rounded-2xl overflow-hidden border border-slate-200">
            <iframe
              src={property.mapEmbedUrl}
              width="100%"
              height="340"
              loading="lazy"
              className="border-0 w-full"
              title={`แผนที่ ${property.nameTh}`}
            />
          </div>
        </section>
      )}

      {/* Reviews */}
      {property.reviews.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-[#1C3A79] mb-4">รีวิวโครงการ</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {property.reviews.map((r) => (
              <div key={r.id} className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                <div className="flex items-center gap-1 text-amber-400 mb-2">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-slate-700 mb-2">{r.comment}</p>
                <div className="text-xs font-semibold text-[#1C3A79]">{r.reviewerName}</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
