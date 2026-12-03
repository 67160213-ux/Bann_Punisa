import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PROPERTY_ADMIN_ROLES, requireApiAuth, writeAuditLog } from "@/lib/rbac";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const property = await prisma.property.findFirst({
    where: {
      deletedAt: null,
      OR: [{ id }, { slug: id }],
    },
    include: {
      buildings: {
        where: { deletedAt: null },
        include: { floors: { orderBy: { floorNumber: "asc" } } },
      },
      roomTypes: {
        where: { deletedAt: null },
        include: {
          rooms: {
            where: { deletedAt: null },
            include: {
              images: true,
              facilities: { include: { facility: true } },
            },
          },
        },
      },
      reviews: {
        where: { isApproved: true, deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      galleries: { where: { isPublished: true }, orderBy: { sortOrder: "asc" } },
    },
  });

  if (!property) {
    return NextResponse.json({ error: "ไม่พบโครงการที่ระบุ" }, { status: 404 });
  }

  return NextResponse.json({ property });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(PROPERTY_ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await req.json();

  try {
    const property = await prisma.property.update({
      where: { id },
      data: {
        ...(body.nameTh !== undefined ? { nameTh: body.nameTh } : {}),
        ...(body.nameEn !== undefined ? { nameEn: body.nameEn } : {}),
        ...(body.tagline !== undefined ? { tagline: body.tagline } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.address !== undefined ? { address: body.address } : {}),
        ...(body.phone !== undefined ? { phone: body.phone } : {}),
        ...(body.lineId !== undefined ? { lineId: body.lineId } : {}),
        ...(body.coverImage !== undefined ? { coverImage: body.coverImage } : {}),
        ...(body.supportsDaily !== undefined ? { supportsDaily: Boolean(body.supportsDaily) } : {}),
        ...(body.supportsMonthly !== undefined ? { supportsMonthly: Boolean(body.supportsMonthly) } : {}),
        ...(body.minPriceDaily !== undefined ? { minPriceDaily: body.minPriceDaily ? Number(body.minPriceDaily) : null } : {}),
        ...(body.minPriceMonthly !== undefined ? { minPriceMonthly: body.minPriceMonthly ? Number(body.minPriceMonthly) : null } : {}),
        ...(body.isPublished !== undefined ? { isPublished: Boolean(body.isPublished) } : {}),
        ...(body.isFeatured !== undefined ? { isFeatured: Boolean(body.isFeatured) } : {}),
      },
    });

    await writeAuditLog({
      userId: auth.session.userId,
      action: "UPDATE_PROPERTY",
      entity: "properties",
      entityId: property.id,
    });

    return NextResponse.json({ property });
  } catch (error) {
    console.error("PATCH /api/properties/[id] error:", error);
    return NextResponse.json({ error: "ไม่สามารถอัปเดตโครงการได้" }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(PROPERTY_ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  await prisma.property.update({
    where: { id },
    data: { deletedAt: new Date(), isPublished: false },
  });

  await writeAuditLog({
    userId: auth.session.userId,
    action: "DELETE_PROPERTY",
    entity: "properties",
    entityId: id,
  });

  return NextResponse.json({ success: true });
}
