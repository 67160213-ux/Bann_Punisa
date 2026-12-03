import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง"),
  password: z.string().min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"),
  fullName: z.string().min(2, "กรุณาระบุชื่อ-นามสกุล"),
  phone: z.string().min(9, "กรุณาระบุเบอร์โทรศัพท์ที่ถูกต้อง"),
});

export const loginSchema = z.object({
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง"),
  password: z.string().min(1, "กรุณาระบุรหัสผ่าน"),
});

export const bookingCreateSchema = z.object({
  propertyId: z.string().min(1, "กรุณาเลือกโครงการ"),
  roomTypeId: z.string().min(1, "กรุณาเลือกประเภทห้อง"),
  roomId: z.string().optional(),
  bookingType: z.enum(["DAILY", "MONTHLY"]),
  checkInDate: z.string().min(1, "กรุณาเลือกวันที่เข้าพัก"),
  checkOutDate: z.string().min(1, "กรุณาเลือกวันที่ออก"),
  guestsCount: z.number().int().min(1).max(10),
  guestName: z.string().min(2, "กรุณาระบุชื่อผู้จอง"),
  guestEmail: z.string().email("รูปแบบอีเมลไม่ถูกต้อง"),
  guestPhone: z.string().min(9, "กรุณาระบุเบอร์โทรศัพท์"),
  guestLineId: z.string().optional(),
  specialRequest: z.string().optional(),
});

export const paymentSubmitSchema = z.object({
  bookingId: z.string().optional(),
  invoiceId: z.string().optional(),
  amount: z.number().int().positive("ยอดเงินต้องมากกว่า 0"),
  method: z.enum(["BANK_TRANSFER", "PROMPTPAY_QR", "PAYMENT_GATEWAY_SANDBOX", "CASH"]),
  slipUrl: z.string().optional(),
  transactionRef: z.string().optional(),
});

export const maintenanceCreateSchema = z.object({
  propertyId: z.string().min(1),
  roomId: z.string().min(1),
  category: z.enum(["PLUMBING", "ELECTRICAL", "AC", "FURNITURE", "INTERNET", "OTHER"]),
  title: z.string().min(3, "กรุณาระบุหัวข้อปัญหา"),
  description: z.string().min(5, "กรุณาระบุรายละเอียดปัญหา"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  imageUrls: z.array(z.string()).optional(),
});

export const reviewCreateSchema = z.object({
  propertyId: z.string().min(1, "กรุณาเลือกโครงการ"),
  reviewerName: z.string().min(2, "กรุณาระบุชื่อผู้รีวิว"),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5, "กรุณาเขียนความเห็นอย่างน้อย 5 ตัวอักษร"),
  imageUrl: z.string().optional(),
});

export const contactCreateSchema = z.object({
  name: z.string().min(2, "กรุณาระบุชื่อ"),
  email: z.string().email("อีเมลไม่ถูกต้อง").optional().or(z.literal("")),
  phone: z.string().min(9, "กรุณาระบุเบอร์โทรศัพท์"),
  propertyInterest: z.string().optional(),
  subject: z.string().min(2, "กรุณาระบุหัวข้อ"),
  message: z.string().min(5, "กรุณาระบุข้อความ"),
});
