"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, AlertCircle, CreditCard, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface RoomTypeOption {
  id: string;
  name: string;
  dailyPrice: number | null;
  monthlyPrice: number | null;
  depositAmount: number;
  maxGuests: number;
}

interface PropertyOption {
  id: string;
  nameTh: string;
  supportsDaily: boolean;
  supportsMonthly: boolean;
  roomTypes: RoomTypeOption[];
}

interface PriceSummary {
  units: number;
  unitLabel: string;
  baseAmount: number;
  depositAmount: number;
  totalAmount: number;
}

function BookingWizardContent() {
  const searchParams = useSearchParams();
  const initialPropId = searchParams.get("propertyId") || "";
  const initialRtId = searchParams.get("roomTypeId") || "";

  const [properties, setProperties] = useState<PropertyOption[]>([]);
  const [propertyId, setPropertyId] = useState(initialPropId);
  const [roomTypeId, setRoomTypeId] = useState(initialRtId);
  const [bookingType, setBookingType] = useState<"DAILY" | "MONTHLY">("MONTHLY");
  const [checkInDate, setCheckInDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [checkOutDate, setCheckOutDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 6);
    return d.toISOString().split("T")[0];
  });
  const [guestsCount, setGuestsCount] = useState(1);

  const [availability, setAvailability] = useState<{
    checked: boolean;
    availableCount: number;
    priceSummary: PriceSummary | null;
    error?: string;
  }>({ checked: false, availableCount: 0, priceSummary: null });

  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestLineId, setGuestLineId] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [createdBooking, setCreatedBooking] = useState<{
    booking: { id: string; bookingNumber: string; totalAmount: number; room: { roomNumber: string } };
    invoice: { id: string; invoiceNumber: string };
  } | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<"PROMPTPAY_QR" | "BANK_TRANSFER" | "PAYMENT_GATEWAY_SANDBOX">("BANK_TRANSFER");
  const [transactionRef, setTransactionRef] = useState("");
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);

  useEffect(() => {
    fetch("/api/properties")
      .then((r) => r.json())
      .then((data) => {
        const list: PropertyOption[] = data.properties || [];
        setProperties(list);
        if (!propertyId && list.length > 0) {
          setPropertyId(list[0].id);
          if (list[0].roomTypes.length > 0) {
            setRoomTypeId(list[0].roomTypes[0].id);
          }
        }
      });

    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) {
          setGuestName(data.user.fullName || "");
          setGuestEmail(data.user.email || "");
          setGuestPhone(data.user.phone || "");
        }
      })
      .catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedProperty = properties.find((p) => p.id === propertyId);
  const roomTypes = selectedProperty?.roomTypes || [];

  const handlePropertyChange = (newPropId: string) => {
    setPropertyId(newPropId);
    const prop = properties.find((p) => p.id === newPropId);
    if (prop && prop.roomTypes.length > 0) {
      setRoomTypeId(prop.roomTypes[0].id);
    } else {
      setRoomTypeId("");
    }
    setAvailability({ checked: false, availableCount: 0, priceSummary: null });
  };

  const checkAvailability = async () => {
    if (!propertyId || !roomTypeId || !checkInDate || !checkOutDate) return;
    setChecking(true);
    setSubmitError("");
    try {
      const qs = new URLSearchParams({
        propertyId,
        roomTypeId,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        bookingType,
      });
      const res = await fetch(`/api/rooms/availability?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setAvailability({ checked: true, availableCount: 0, priceSummary: null, error: data.error });
      } else {
        setAvailability({
          checked: true,
          availableCount: data.availableCount,
          priceSummary: data.priceSummary,
        });
      }
    } catch {
      setAvailability({ checked: true, availableCount: 0, priceSummary: null, error: "ไม่สามารถตรวจสอบห้องว่างได้" });
    } finally {
      setChecking(false);
    }
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          roomTypeId,
          bookingType,
          checkInDate,
          checkOutDate,
          guestsCount,
          guestName,
          guestEmail,
          guestPhone,
          guestLineId,
          specialRequest,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "ไม่สามารถสร้างการจองได้");
      } else {
        setCreatedBooking(data);
      }
    } catch {
      setSubmitError("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdBooking) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: createdBooking.booking.id,
          invoiceId: createdBooking.invoice.id,
          amount: createdBooking.booking.totalAmount,
          method: paymentMethod,
          transactionRef: transactionRef || undefined,
        }),
      });
      if (res.ok) {
        setPaymentSubmitted(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (createdBooking) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="w-8 h-8 shrink-0" />
            <div>
              <h1 className="text-2xl font-bold">สร้างรายการจองสำเร็จ!</h1>
              <p className="text-sm text-slate-600">หมายเลขการจอง: {createdBooking.booking.bookingNumber}</p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 text-sm space-y-1.5">
            <div>ห้องที่จัดสรร: <strong>ห้อง {createdBooking.booking.room.roomNumber}</strong></div>
            <div>ใบแจ้งหนี้: <strong>{createdBooking.invoice.invoiceNumber}</strong></div>
            <div>ยอดชำระทั้งหมด: <strong className="text-[#1C3A79] text-lg">{formatCurrency(createdBooking.booking.totalAmount)}</strong></div>
          </div>

          {paymentSubmitted ? (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-sm text-[#1C3A79] space-y-3">
              <p className="font-semibold">บันทึกการแจ้งชำระเงินเรียบร้อยแล้ว (รอเจ้าหน้าที่ตรวจสอบ)</p>
              <p className="text-xs text-slate-600">
                ระบบจะอัปเดตสถานะเป็น Confirmed เมื่อเจ้าหน้าที่ตรวจสอบยอดเงินเรียบร้อย คุณสามารถติดตามสถานะได้ที่หน้า Customer Portal
              </p>
              <Link
                href="/customer/bookings"
                className="inline-block bg-[#1C3A79] text-white px-5 py-2.5 rounded-lg font-medium"
              >
                ไปที่ประวัติการจองของฉัน
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmitPayment} className="space-y-4 border-t border-slate-200 pt-5">
              <h2 className="font-bold text-[#1C3A79] flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                <span>แจ้งชำระเงิน / ชำระผ่าน Sandbox</span>
              </h2>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
              >
                <option value="BANK_TRANSFER">โอนผ่านบัญชีธนาคาร</option>
                <option value="PROMPTPAY_QR">PromptPay QR</option>
                <option value="PAYMENT_GATEWAY_SANDBOX">Payment Gateway (Sandbox)</option>
              </select>
              <input
                type="text"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                placeholder="เลขอ้างอิงการโอน / หมายเหตุ (ถ้ามี)"
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#1C3A79] hover:bg-[#073763] text-white font-semibold py-3 rounded-xl transition"
              >
                {submitting ? "กำลังบันทึก..." : "ส่งข้อมูลการชำระเงินเพื่อรอตรวจสอบ"}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#1C3A79] flex items-center gap-2">
          <CalendarCheck className="w-7 h-7" />
          <span>จองห้องพักออนไลน์ (Real-time Availability)</span>
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          ตรวจสอบห้องว่างตามช่วงวันที่ คำนวณค่าเช่าและมัดจำอัตโนมัติ พร้อมระบบป้องกันการจองซ้ำ
        </p>
      </div>

      <form onSubmit={handleCreateBooking} className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <h2 className="font-bold text-lg text-[#1C3A79]">1. เลือกโครงการและช่วงเวลาเข้าพัก</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">โครงการที่พัก</label>
              <select
                value={propertyId}
                onChange={(e) => handlePropertyChange(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
                required
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.nameTh}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">ประเภทห้องพัก</label>
              <select
                value={roomTypeId}
                onChange={(e) => setRoomTypeId(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
                required
              >
                {roomTypes.map((rt) => (
                  <option key={rt.id} value={rt.id}>{rt.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">รูปแบบการจอง</label>
              <select
                value={bookingType}
                onChange={(e) => setBookingType(e.target.value as "DAILY" | "MONTHLY")}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm"
              >
                <option value="MONTHLY">รายเดือน</option>
                <option value="DAILY">รายวัน</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">วันที่เข้าพัก</label>
              <input
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">วันที่ออก</label>
              <input
                type="date"
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="w-40">
              <label className="block text-xs font-medium text-slate-600 mb-1">จำนวนผู้เข้าพัก</label>
              <input
                type="number"
                min={1}
                max={6}
                value={guestsCount}
                onChange={(e) => setGuestsCount(Number(e.target.value))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={checkAvailability}
              disabled={checking}
              className="mt-5 bg-blue-50 hover:bg-blue-100 text-[#1C3A79] font-semibold px-4 py-2.5 rounded-lg text-sm transition flex items-center gap-2"
            >
              {checking && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>ตรวจสอบห้องว่าง & คำนวณราคา</span>
            </button>
          </div>

          <h2 className="font-bold text-lg text-[#1C3A79] pt-4 border-t border-slate-100">
            2. ข้อมูลผู้จอง
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">ชื่อ-นามสกุล *</label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">เบอร์โทรศัพท์ *</label>
              <input
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">อีเมล *</label>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">LINE ID (ถ้ามี)</label>
              <input
                type="text"
                value={guestLineId}
                onChange={(e) => setGuestLineId(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">คำขอเพิ่มเติม</label>
            <textarea
              rows={2}
              value={specialRequest}
              onChange={(e) => setSpecialRequest(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        {/* Summary Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-6 space-y-4 sticky top-24">
            <h3 className="font-bold text-lg text-[#1C3A79]">สรุปรายการและสถานะห้องว่าง</h3>

            {availability.checked && availability.error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{availability.error}</span>
              </div>
            )}

            {availability.checked && !availability.error && (
              <div
                className={`p-3 rounded-xl text-sm font-medium ${
                  availability.availableCount > 0
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                {availability.availableCount > 0
                  ? `✓ มีห้องว่างพร้อมเข้าพัก ${availability.availableCount} ห้อง`
                  : "✕ ไม่มีห้องว่างในช่วงวันที่เลือก"}
              </div>
            )}

            {availability.priceSummary && (
              <div className="bg-white rounded-xl p-4 border border-slate-200 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    ค่าห้องพัก ({availability.priceSummary.units} {availability.priceSummary.unitLabel})
                  </span>
                  <span className="font-semibold">{formatCurrency(availability.priceSummary.baseAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">ค่ามัดจำ / เงินประกัน</span>
                  <span className="font-semibold">{formatCurrency(availability.priceSummary.depositAmount)}</span>
                </div>
                <div className="border-t border-slate-100 pt-2 flex justify-between text-base font-bold text-[#1C3A79]">
                  <span>ยอดรวมที่ต้องชำระ</span>
                  <span>{formatCurrency(availability.priceSummary.totalAmount)}</span>
                </div>
              </div>
            )}

            {submitError && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#1C3A79] hover:bg-[#073763] text-white font-semibold py-3.5 rounded-xl shadow transition disabled:opacity-50"
            >
              {submitting ? "กำลังดำเนินการ..." : "ยืนยันการจองห้องพัก"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="max-w-5xl mx-auto px-4 py-12 text-center">กำลังโหลด...</div>}>
      <BookingWizardContent />
    </Suspense>
  );
}
