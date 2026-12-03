import { NextRequest, NextResponse } from "next/server";
import { RoleCode } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ADMIN_ROLES, requireApiAuth, writeAuditLog } from "@/lib/rbac";

export async function GET() {
  const auth = await requireApiAuth(ADMIN_ROLES);
  if ("error" in auth) return auth.error;

  const settings = await prisma.setting.findMany({ orderBy: { key: "asc" } });
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiAuth([RoleCode.SUPER_ADMIN, RoleCode.ADMIN]);
  if ("error" in auth) return auth.error;

  const body = await req.json();
  const updated = await prisma.setting.upsert({
    where: { key: body.key },
    update: { value: String(body.value) },
    create: {
      key: String(body.key),
      value: String(body.value),
      group: body.group || "GENERAL",
      description: body.description || null,
    },
  });

  await writeAuditLog({
    userId: auth.session.userId,
    action: "UPDATE_SETTING",
    entity: "settings",
    entityId: updated.id,
    details: `${updated.key}`,
  });

  return NextResponse.json({ setting: updated });
}
