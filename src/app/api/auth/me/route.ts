import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      avatarUrl: true,
      role: { select: { code: true, name: true } },
      customer: {
        select: {
          id: true,
          address: true,
          emergencyContact: true,
          emergencyPhone: true,
          lineId: true,
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      role: user.role.code,
      roleName: user.role.name,
      customer: user.customer,
    },
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }

  const body = await req.json();
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : undefined;
  const phone = typeof body.phone === "string" ? body.phone.trim() : undefined;
  const address = typeof body.address === "string" ? body.address.trim() : undefined;
  const emergencyContact = typeof body.emergencyContact === "string" ? body.emergencyContact.trim() : undefined;
  const emergencyPhone = typeof body.emergencyPhone === "string" ? body.emergencyPhone.trim() : undefined;
  const lineId = typeof body.lineId === "string" ? body.lineId.trim() : undefined;

  const updated = await prisma.user.update({
    where: { id: session.userId },
    data: {
      ...(fullName ? { fullName } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(session.customerId
        ? {
            customer: {
              update: {
                ...(address !== undefined ? { address } : {}),
                ...(emergencyContact !== undefined ? { emergencyContact } : {}),
                ...(emergencyPhone !== undefined ? { emergencyPhone } : {}),
                ...(lineId !== undefined ? { lineId } : {}),
              },
            },
          }
        : {}),
    },
    include: { role: true, customer: true },
  });

  return NextResponse.json({
    user: {
      id: updated.id,
      email: updated.email,
      fullName: updated.fullName,
      phone: updated.phone,
      role: updated.role.code,
      customer: updated.customer,
    },
  });
}
