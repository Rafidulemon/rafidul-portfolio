import { NextResponse } from "next/server";
import { getAdminSession, requireAdmin } from "@/app/lib/admin/guard";
import { hasSessionSecret } from "@/app/lib/admin/session";
import {
  listSessions,
  recentAttempts,
  revokeOtherSessions,
  revokeSessionById,
} from "@/app/lib/admin/sessions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

/** Configuration checks. Only pass/fail is sent to the browser, never a secret or its length. */
function checks() {
  const username = (process.env.ADMIN_USERNAME ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  return {
    sessionSecret: hasSessionSecret() && (process.env.ADMIN_SESSION_SECRET ?? "").length >= 32,
    strongPassword: password.length >= 16 && new Set(password).size >= 8,
    uncommonUsername: !!username && !["admin", "administrator", "root", "user", "test"].includes(username),
    https: process.env.NODE_ENV === "production",
    publicEmailSecret: Boolean(process.env.NEXT_PUBLIC_EMAIL_PASS),
  };
}

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const session = await getAdminSession();
  try {
    const [sessions, log] = await Promise.all([listSessions(session?.sid ?? null), recentAttempts(30)]);
    return NextResponse.json({ sessions, ...log, checks: checks() }, { headers: noStore });
  } catch (error) {
    console.error("[admin] security:", error);
    return NextResponse.json({ error: "Could not load security data" }, { status: 500, headers: noStore });
  }
}

export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const session = await getAdminSession();
  let body: { action?: unknown; id?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  try {
    if (body.action === "revoke_others") {
      if (!session?.sid) return NextResponse.json({ error: "No session to keep" }, { status: 400 });
      const revoked = await revokeOtherSessions(session.sid);
      return NextResponse.json({ ok: true, revoked }, { headers: noStore });
    }
    if (body.action === "revoke" && typeof body.id === "string" && /^[a-f0-9]{64}$/.test(body.id)) {
      const ok = await revokeSessionById(body.id);
      return NextResponse.json({ ok }, { status: ok ? 200 : 404, headers: noStore });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error("[admin] security action:", error);
    return NextResponse.json({ error: "Could not update sessions" }, { status: 500 });
  }
}
