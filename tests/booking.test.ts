import { describe, it, expect } from "vitest";
import { BookingType } from "@prisma/client";
import { calculateBookingPrice } from "../src/services/booking.service";
import { hashPassword, verifyPassword, signSessionToken, verifySessionToken } from "../src/lib/auth";

describe("Punisa Booking & Auth Core Logic", () => {
  it("calculates DAILY booking price correctly", () => {
    const res = calculateBookingPrice({
      bookingType: BookingType.DAILY,
      checkInDate: new Date("2026-12-01"),
      checkOutDate: new Date("2026-12-04"),
      dailyPrice: 690,
      monthlyPrice: 4500,
      depositAmount: 500,
    });
    expect(res.units).toBe(3);
    expect(res.baseAmount).toBe(2070);
    expect(res.totalAmount).toBe(2570);
  });

  it("calculates MONTHLY booking price correctly", () => {
    const res = calculateBookingPrice({
      bookingType: BookingType.MONTHLY,
      checkInDate: new Date("2026-12-01"),
      checkOutDate: new Date("2027-06-01"),
      dailyPrice: null,
      monthlyPrice: 3500,
      depositAmount: 5000,
    });
    expect(res.baseAmount).toBe(3500);
    expect(res.depositAmount).toBe(5000);
    expect(res.totalAmount).toBe(8500);
  });

  it("hashes and verifies password securely with bcrypt", async () => {
    const hash = await hashPassword("PunisaTest@2026");
    expect(hash).not.toBe("PunisaTest@2026");
    expect(await verifyPassword("PunisaTest@2026", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("signs and verifies JWT session token", async () => {
    const token = await signSessionToken({
      userId: "user_1",
      email: "test@punisaresident.com",
      fullName: "Test User",
      role: "CUSTOMER",
      customerId: "cust_1",
    });
    const decoded = await verifySessionToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.userId).toBe("user_1");
    expect(decoded?.role).toBe("CUSTOMER");
  });
});
