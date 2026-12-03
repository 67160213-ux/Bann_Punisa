import { NextRequest, NextResponse } from "next/server";
import { RoleCode } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { writeAuditLog } from "@/lib/rbac";
import { registerSchema } from "@/validations";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const { email, password, fullName, phone } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json(
        { error: "อีเมลนี้ถูกใช้งานแล้ว" },
        { status: 409 }
      );
    }

    const customerRole = await prisma.role.findUnique({
      where: { code: RoleCode.CUSTOMER },
    });
    if (!customerRole) {
      return NextResponse.json(
        { error: "ไม่พบข้อมูลบทบาทผู้ใช้ในระบบ" },
        { status: 500 }
      );
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        fullName,
        phone,
        roleId: customerRole.id,
        customer: {
          create: {},
        },
      },
      include: {
        role: true,
        customer: true,
      },
    });

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role.code,
      customerId: user.customer?.id ?? null,
    });

    await writeAuditLog({
      userId: user.id,
      action: "REGISTER",
      entity: "users",
      entityId: user.id,
      details: `Customer registered: ${user.email}`,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone,
          role: user.role.code,
          customerId: user.customer?.id ?? null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการสมัครสมาชิก" }, { status: 500 });
  }
}
