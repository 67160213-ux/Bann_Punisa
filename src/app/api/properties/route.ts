import { NextRequest, NextResponse } from "next/server";
import { PropertyType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PROPERTY_ADMIN_ROLES, requireApiAuth, writeAuditLog } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const rentalType = searchParams.get("rentalType"); // "DAILY" | "MONTHLY"
    const propertyType = searchParams.get("propertyType") as PropertyType | null;
    const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : null;
    const includeUnpublished = searchParams.get("all") === "true";

    const properties = await prisma.property.findMany({
      where: {
        deletedAt: null,
        ...(includeUnpublished ? {} : { isPublished: true }),
        ...(propertyType ? { propertyType } : {}),
        ...(rentalType === "DAILY" ? { supportsDaily: true } : {}),
        ...(rentalType === "MONTHLY" ? { supportsMonthly: true } : {}),
        ...(q
          ? {
              OR: [
                { nameTh: { contains: q, mode: "insensitive" } },
                { nameEn: { contains: q, mode: "insensitive" } },
                { address: { contains: q, mode: "insensitive" } },
                { tagline: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
        ...(maxPrice
          ? {
              OR: [
                { minPriceMonthly: { lte: maxPrice } },
                { minPriceDaily: { lte: maxPrice } },
              ],
            }
          : {}),
      },
      include: {
        roomTypes: {
          where: { deletedAt: null },
          orderBy: { monthlyPrice: "asc" },
        },
        _count: {
          select: {
            rooms: { where: { deletedAt: null } },
            reviews: { where: { isApproved: true, deletedAt: null } },
          },
        },
      },
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json({ properties });
  } catch (error) {
    console.error("GET /api/properties error:", error);
    return NextResponse.json({ error: "ไม่สามารถโหลดข้อมูลโครงการได้" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(PROPERTY_ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    if (!body.slug || !body.nameTh || !body.nameEn || !body.propertyType || !body.address || !body.description) {
      return NextResponse.json({ error: "กรุณากรอกข้อมูลโครงการให้ครบถ้วน" }, { status: 400 });
    }

    const property = await prisma.property.create({
      data: {
        slug: String(body.slug).trim().toLowerCase(),
        nameTh: String(body.nameTh).trim(),
        nameEn: String(body.nameEn).trim(),
        propertyType: body.propertyType,
        tagline: body.tagline || null,
        description: String(body.description),
        address: String(body.address),
        phone: body.phone || null,
        lineId: body.lineId || null,
        coverImage: body.coverImage || null,
        supportsDaily: Boolean(body.supportsDaily),
        supportsMonthly: body.supportsMonthly !== false,
        minPriceDaily: body.minPriceDaily ? Number(body.minPriceDaily) : null,
        minPriceMonthly: body.minPriceMonthly ? Number(body.minPriceMonthly) : null,
        isFeatured: Boolean(body.isFeatured),
        isPublished: body.isPublished !== false,
      },
    });

    await writeAuditLog({
      userId: auth.session.userId,
      action: "CREATE_PROPERTY",
      entity: "properties",
      entityId: property.id,
      details: property.nameTh,
    });

    return NextResponse.json({ property }, { status: 201 });
  } catch (error) {
    console.error("POST /api/properties error:", error);
    return NextResponse.json({ error: "ไม่สามารถสร้างโครงการได้ (slug อาจซ้ำ)" }, { status: 400 });
  }
}
