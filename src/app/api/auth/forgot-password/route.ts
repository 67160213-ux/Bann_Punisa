import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = typeof body.email === "string" ? body.email.toLowerCase().trim() : "";
  if (!email) {
    return NextResponse.json({ error: "กรุณาระบุอีเมล" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (user && !user.deletedAt) {
    const token = crypto.randomBytes(24).toString("hex");
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: token,
        resetTokenExpiresAt: new Date(Date.now() + 1000 * 60 * 60),
      },
    });
    // In production, send via SMTP Email Service; in dev return preview link safely
    return NextResponse.json({
      message: "หากอีเมลนี้อยู่ในระบบ เราได้ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว",
      ...(process.env.NODE_ENV !== "production" ? { devResetToken: token } : {}),
    });
  }

  return NextResponse.json({
    message: "หากอีเมลนี้อยู่ในระบบ เราได้ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว",
  });
}
