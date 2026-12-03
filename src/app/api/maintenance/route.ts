import { NextRequest, NextResponse } from "next/server";
import { MaintenancePriority, MaintenanceStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ADMIN_ROLES, requireApiAuth, writeAuditLog } from "@/lib/rbac";
import { maintenanceCreateSchema } from "@/validations";
import { generateCode } from "@/lib/utils";

function classifyMaintenancePriority(title: string, description: string): MaintenancePriority {
  const text = `${title} ${description}`.toLowerCase();
  if (text.includes("ไฟดับ") || text.includes("น้ำรั่ว") || text.includes("ช็อต") || text.includes("ด่วน")) {
    return MaintenancePriority.URGENT;
  }
  if (text.includes("แอร์") || text.includes("ท่อตัน") || text.includes("ล็อก")) {
    return MaintenancePriority.HIGH;
  }
  return MaintenancePriority.MEDIUM;
}

export async function GET() {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  const isStaff = ADMIN_ROLES.includes(auth.session.role);
  let roomIds: string[] | undefined;

  if (!isStaff) {
    if (!auth.session.customerId) return NextResponse.json({ requests: [] });
    const tenants = await prisma.tenant.findMany({
      where: { customerId: auth.session.customerId },
      select: { roomId: true },
    });
    roomIds = tenants.map((t) => t.roomId);
    if (roomIds.length === 0) return NextResponse.json({ requests: [] });
  }

  const requests = await prisma.maintenanceRequest.findMany({
    where: {
      deletedAt: null,
      ...(roomIds ? { roomId: { in: roomIds } } : {}),
    },
    include: {
      property: { select: { id: true, nameTh: true } },
      room: { select: { id: true, roomNumber: true } },
      assignedTo: { select: { id: true, fullName: true } },
      images: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ requests });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const parsed = maintenanceCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "ข้อมูลแจ้งซ่อมไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const user = await prisma.user.findUnique({ where: { id: auth.session.userId } });
    const aiPriority =
      (data.priority as MaintenancePriority) || classifyMaintenancePriority(data.title, data.description);

    const request = await prisma.maintenanceRequest.create({
      data: {
        ticketNumber: generateCode("MT"),
        propertyId: data.propertyId,
        roomId: data.roomId,
        requesterName: user?.fullName || auth.session.fullName,
        requesterPhone: user?.phone || "-",
        category: data.category,
        title: data.title,
        description: data.description,
        priority: aiPriority,
        status: MaintenanceStatus.SUBMITTED,
        ...(data.imageUrls && data.imageUrls.length > 0
          ? {
              images: {
                create: data.imageUrls.map((url) => ({ url })),
              },
            }
          : {}),
      },
      include: {
        property: { select: { nameTh: true } },
        room: { select: { roomNumber: true } },
        images: true,
      },
    });

    await writeAuditLog({
      userId: auth.session.userId,
      action: "CREATE_MAINTENANCE",
      entity: "maintenance_requests",
      entityId: request.id,
      details: request.ticketNumber,
    });

    return NextResponse.json({ request }, { status: 201 });
  } catch (error) {
    console.error("POST /api/maintenance error:", error);
    return NextResponse.json({ error: "ไม่สามารถส่งคำร้องแจ้งซ่อมได้" }, { status: 500 });
  }
}
