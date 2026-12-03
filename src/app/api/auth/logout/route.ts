import { NextResponse } from "next/server";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { writeAuditLog } from "@/lib/rbac";

export async function POST() {
  const session = await getSession();
  if (session) {
    await writeAuditLog({
      userId: session.userId,
      action: "LOGOUT",
      entity: "users",
      entityId: session.userId,
    });
  }
  await clearSessionCookie();
  return NextResponse.json({ success: true });
}
