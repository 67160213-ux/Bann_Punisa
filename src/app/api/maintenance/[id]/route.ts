import { NextRequest, NextResponse } from "next/server";
import { MaintenanceStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ADMIN_ROLES, requireApiAuth, writeAuditLog } from "@/lib/rbac";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth(ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await req.json();
  const status = body.status as MaintenanceStatus | undefined;

  const updated = await prisma.maintenanceRequest.update({
    where: { id },
    data: {
      ...(status ? { status } : {}),
      ...(body.assignedToId !== undefined ? { assignedToId: body.assignedToId || null } : {}),
      ...(body.resolutionNote !== undefined ? { resolutionNote: body.resolutionNote } : {}),
      ...(status === MaintenanceStatus.COMPLETED ? { completedAt: new Date() } : {}),
    },
  });

  await writeAuditLog({
    userId: auth.session.userId,
    action: "UPDATE_MAINTENANCE",
    entity: "maintenance_requests",
    entityId: id,
    details: `Status -> ${updated.status}`,
  });

  return NextResponse.json({ request: updated });
}
