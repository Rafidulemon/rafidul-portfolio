import { NextResponse } from "next/server";
import { credentialsValid, sameOrigin } from "@/app/lib/admin/guard";
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  createSessionToken,
  newSessionId,
} from "@/app/lib/admin/session";
import { createSession, loginAllowed, pruneAuthTables, recordAttempt } from "@/app/lib/admin/sessions";
import { dbEnabled } from "@/app/lib/db";
import { getClientIp, rateLimit } from "@/app/lib/ai/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const noStore = { "Cache-Control": "no-store" };

const tooMany = (retryAfter: number) => {
  const minutes = Math.ceil(retryAfter / 60);
  const wait = minutes >= 90 ? `${Math.ceil(minutes / 60)} hours` : `${minutes} min`;
  return NextResponse.json(
    { success: false, error: `Too many failed attempts. Try again in ${wait}.` },
    { status: 429, headers: { ...noStore, "Retry-After": String(retryAfter) } }
  );
};

export async function POST(req: Request) {
  // Login CSRF: only the admin sign-in page on this site may post here.
  if (!sameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Bad origin" }, { status: 403, headers: noStore });
  }

  const ip = getClientIp(req);
  const userAgent = (req.headers.get("user-agent") ?? "").slice(0, 300);

  // Cheap per-instance check first, then the shared (database) limits.
  const local = rateLimit(`admin-login:${ip}`, 10, 15 * 60_000);
  if (!local.ok) return tooMany(local.retryAfter);
  if (dbEnabled) {
    try {
      const allowed = await loginAllowed(ip);
      if (!allowed.ok) return tooMany(allowed.retryAfter);
    } catch (error) {
      console.error("[admin] login throttle check failed:", error);
    }
  }

  let username = "";
  let password = "";
  try {
    const body = await req.json();
    username = String(body.username ?? "").slice(0, 200);
    password = String(body.password ?? "").slice(0, 200);
  } catch {
    return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400, headers: noStore });
  }

  if (!credentialsValid(username, password)) {
    if (dbEnabled) await recordAttempt(ip, userAgent, false, "wrong credentials").catch(() => {});
    await sleep(700); // slows down guessing
    return NextResponse.json(
      { success: false, error: "Invalid username or password" },
      { status: 401, headers: noStore }
    );
  }

  const sid = dbEnabled ? newSessionId() : undefined;
  const token = await createSessionToken(sid);
  if (!token) {
    return NextResponse.json(
      { success: false, error: "Admin login is not configured on the server" },
      { status: 500, headers: noStore }
    );
  }
  if (sid) {
    try {
      await createSession(sid, ip, userAgent);
      await recordAttempt(ip, userAgent, true);
      pruneAuthTables().catch(() => {});
    } catch (error) {
      console.error("[admin] could not create session:", error);
      return NextResponse.json(
        { success: false, error: "Could not start a session. Try again in a moment." },
        { status: 503, headers: noStore }
      );
    }
  }

  const res = NextResponse.json({ success: true }, { headers: noStore });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return res;
}
