import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarCheck, CheckCircle2, Maximize2, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function RoomDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const room = await prisma.room.findFirst({
    where: { id, deletedAt: null },
    include: {
      property: true,
      building: true,
      floor: true,
      roomType: true,
      images: { orderBy: { sortOrder: "asc" } },
      facilities: { include: { facility: true } },
    },
  });

  if (!room) notFound();

  const primaryImage =
    room.images[0]?.url ||
    room.property.coverImage ||
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80";

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <Link
        href={`/properties/${room.property.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3A79] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>กลับไปหน้า {room.property.nameTh}</span>
      </Link>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-3">
          <div className="relative h-80 sm:h-96 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
            <Image src={primaryImage} alt={`ห้อง ${room.roomNumber}`} fill className="object-cover" />
          </div>
          {room.images.length > 1 && (
            <div className="grid grid-cols-3 gap-3">
              {room.images.slice(1).map((img) => (
                <div key={img.id} className="relative h-24 rounded-xl overflow-hidden border border-slate-200">
                  <Image src={img.url} alt={img.caption || "Room"} fill className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div>
            <span className="text-xs font-semibold text-[#4468AF] uppercase">
              {room.property.nameTh} • {room.building.name} • {room.floor.name}
            </span>
            <h1 className="text-2xl font-bold text-[#1C3A79] mt-1">
              {room.roomType.name} (ห้อง {room.roomNumber})
            </h1>
            <div className="mt-2 inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#1C3A79]">
              สถานะปัจจุบัน: {room.status}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 p-4 rounded-xl">
            <div className="flex items-center gap-2 text-slate-700">
              <Maximize2 className="w-4 h-4 text-[#4468AF]" />
              <span>ขนาด {room.roomType.sizeSqm || "-"} ตร.ม.</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Users className="w-4 h-4 text-[#4468AF]" />
              <span>สูงสุด {room.roomType.maxGuests} ท่าน</span>
            </div>
          </div>

          <div className="space-y-1.5 border-y border-slate-100 py-4">
            {room.roomType.monthlyPrice && (
              <div className="text-xl font-bold text-[#1C3A79]">
                รายเดือน {formatCurrency(room.roomType.monthlyPrice)}
                <span className="text-xs font-normal text-slate-500"> / เดือน</span>
              </div>
            )}
            {room.roomType.dailyPrice && (
              <div className="text-base font-semibold text-emerald-700">
                รายวัน {formatCurrency(room.roomType.dailyPrice)} / คืน
              </div>
            )}
            <div className="text-xs text-slate-500">
              ค่ามัดจำ/ประกัน: {formatCurrency(room.roomType.depositAmount)} • ค่าน้ำ{" "}
              {room.roomType.waterRatePerUnit} บ./หน่วย • ค่าไฟ {room.roomType.electricRatePerUnit} บ./หน่วย
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold text-[#1C3A79] mb-2">สิ่งอำนวยความสะดวกภายในห้อง</h2>
            <div className="grid grid-cols-2 gap-2">
              {room.facilities.map((rf) => (
                <div key={rf.id} className="flex items-center gap-1.5 text-xs text-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{rf.facility.nameTh}</span>
                </div>
              ))}
            </div>
          </div>

          <Link
            href={`/booking?propertyId=${room.propertyId}&roomTypeId=${room.roomTypeId}`}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#1C3A79] hover:bg-[#073763] text-white font-semibold py-3 rounded-xl transition"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>จองห้องพักประเภทนี้</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
