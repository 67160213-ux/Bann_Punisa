import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ADMIN_ROLES, requireApiAuth } from "@/lib/rbac";
import { contactCreateSchema } from "@/validations";

export async function GET() {
  const auth = await requireApiAuth(ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  const inquiries = await prisma.contactInquiry.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ inquiries });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = contactCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "กรุณากรอกข้อมูลให้ครบถ้วน" },
      { status: 400 }
    );
  }

  const inquiry = await prisma.contactInquiry.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email || null,
      phone: parsed.data.phone,
      propertyInterest: parsed.data.propertyInterest || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
    },
  });

  return NextResponse.json(
    { inquiry, message: "ส่งข้อความเรียบร้อยแล้ว เจ้าหน้าที่จะติดต่อกลับโดยเร็วที่สุด" },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiAuth(ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  const body = await req.json();
  const inquiry = await prisma.contactInquiry.update({
    where: { id: body.id },
    data: {
      ...(body.status ? { status: body.status } : {}),
      ...(body.adminNotes !== undefined ? { adminNotes: body.adminNotes } : {}),
    },
  });

  return NextResponse.json({ inquiry });
}
