import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const token = typeof body.token === "string" ? body.token.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!token || password.length < 6) {
    return NextResponse.json(
      { error: "โทเคนไม่ถูกต้องหรือรหัสผ่านสั้นเกินไป (อย่างน้อย 6 ตัวอักษร)" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findFirst({
    where: {
      resetToken: token,
      resetTokenExpiresAt: { gt: new Date() },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "ลิงก์รีเซ็ตรหัสผ่านหมดอายุหรือไม่ถูกต้อง" }, { status: 400 });
  }

  const passwordHash = await hashPassword(password);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      resetToken: null,
      resetTokenExpiresAt: null,
    },
  });

  return NextResponse.json({ success: true, message: "ตั้งรหัสผ่านใหม่สำเร็จ" });
}
