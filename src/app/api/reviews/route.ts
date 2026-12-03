import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ADMIN_ROLES, requireApiAuth, writeAuditLog } from "@/lib/rbac";
import { reviewCreateSchema } from "@/validations";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const all = searchParams.get("all") === "true";

  if (all) {
    const auth = await requireApiAuth(ADMIN_ROLES);
    if ("error" in auth) return auth.error;
  }

  const reviews = await prisma.review.findMany({
    where: {
      deletedAt: null,
      ...(all ? {} : { isApproved: true }),
    },
    include: {
      property: { select: { id: true, nameTh: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // Simple honeypot anti-spam check
    if (body.website) {
      return NextResponse.json({ error: "Spam detected" }, { status: 400 });
    }

    const parsed = reviewCreateSchema.safeParse({
      ...body,
      rating: Number(body.rating),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "ข้อมูลรีวิวไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const review = await prisma.review.create({
      data: {
        propertyId: parsed.data.propertyId,
        reviewerName: parsed.data.reviewerName,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        imageUrl: parsed.data.imageUrl || null,
        isApproved: false, // Requires Admin approval
      },
    });

    return NextResponse.json(
      { review, message: "ส่งรีวิวเรียบร้อยแล้ว รอการอนุมัติจากผู้ดูแลระบบ" },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json({ error: "ไม่สามารถบันทึกรีวิวได้" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiAuth(ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  const body = await req.json();
  const review = await prisma.review.update({
    where: { id: body.id },
    data: { isApproved: Boolean(body.isApproved) },
  });

  await writeAuditLog({
    userId: auth.session.userId,
    action: body.isApproved ? "APPROVE_REVIEW" : "HIDE_REVIEW",
    entity: "reviews",
    entityId: review.id,
  });

  return NextResponse.json({ review });
}
