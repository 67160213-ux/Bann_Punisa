import { NextRequest, NextResponse } from "next/server";
import { RoleCode } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiAuth, writeAuditLog } from "@/lib/rbac";

export async function GET() {
  const auth = await requireApiAuth([RoleCode.SUPER_ADMIN, RoleCode.ADMIN]);
  if ("error" in auth) return auth.error;

  const [users, roles, auditLogs] = await Promise.all([
    prisma.user.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        isActive: true,
        createdAt: true,
        role: { select: { id: true, code: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.role.findMany({ orderBy: { code: "asc" } }),
    prisma.auditLog.findMany({
      take: 30,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { fullName: true, email: true } } },
    }),
  ]);

  return NextResponse.json({ users, roles, auditLogs });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiAuth([RoleCode.SUPER_ADMIN]);
  if ("error" in auth) return auth.error;

  const body = await req.json();
  const updated = await prisma.user.update({
    where: { id: body.id },
    data: {
      ...(body.roleId ? { roleId: body.roleId } : {}),
      ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
    },
    include: { role: true },
  });

  await writeAuditLog({
    userId: auth.session.userId,
    action: "UPDATE_USER_ROLE",
    entity: "users",
    entityId: updated.id,
    details: `Role: ${updated.role.code}, Active: ${updated.isActive}`,
  });

  return NextResponse.json({ user: updated });
}
