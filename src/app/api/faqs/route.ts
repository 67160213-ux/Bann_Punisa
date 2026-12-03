import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ADMIN_ROLES, requireApiAuth } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const all = searchParams.get("all") === "true";

  if (all) {
    const auth = await requireApiAuth(ADMIN_ROLES);
    if ("error" in auth) return auth.error;
  }

  const faqs = await prisma.faq.findMany({
    where: all ? {} : { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({ faqs });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  const body = await req.json();
  if (!body.question || !body.answer) {
    return NextResponse.json({ error: "กรุณาระบุคำถามและคำตอบ" }, { status: 400 });
  }

  const faq = await prisma.faq.create({
    data: {
      question: String(body.question),
      answer: String(body.answer),
      category: body.category || "GENERAL",
      sortOrder: Number(body.sortOrder || 0),
      isPublished: body.isPublished !== false,
    },
  });

  return NextResponse.json({ faq }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiAuth(ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  const body = await req.json();
  const faq = await prisma.faq.update({
    where: { id: body.id },
    data: {
      ...(body.question !== undefined ? { question: body.question } : {}),
      ...(body.answer !== undefined ? { answer: body.answer } : {}),
      ...(body.isPublished !== undefined ? { isPublished: Boolean(body.isPublished) } : {}),
    },
  });

  return NextResponse.json({ faq });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiAuth(ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.faq.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
