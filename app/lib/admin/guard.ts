import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { dbEnabled } from "../db";
import { SESSION_COOKIE, readSessionToken } from "./session";
import { sessionActive } from "./sessions";

const sha = (s: string) => new Uint8Array(createHash("sha256").update(s).digest());

/** Constant-time credential check against ADMIN_USERNAME / ADMIN_PASSWORD. */
export function credentialsValid(username: string, password: string): boolean {
  const u = process.env.ADMIN_USERNAME;
  const p = process.env.ADMIN_PASSWORD;
  if (!u || !p) return false;
  // Compare both fields even when the first fails, so timing doesn't reveal which was wrong.
  const userOk = timingSafeEqual(sha(username), sha(u));
  const passOk = timingSafeEqual(sha(password), sha(p));
  return userOk && passOk;
}

/**
 * The signed-in admin session, or null. Checks the signature and expiry, then that the session
 * still exists and hasn't been revoked (signed out, or "sign out other devices").
 */
export async function getAdminSession(): Promise<{ sid: string | null } | null> {
  const payload = await readSessionToken(cookies().get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  if (!dbEnabled) return { sid: null }; // no database: signed tokens only
  // Tokens issued before server-side sessions existed carry no id and are no longer accepted.
  if (!payload.sid) return null;
  try {
    return (await sessionActive(payload.sid)) ? { sid: payload.sid } : null;
  } catch (error) {
    // Database outage: keep the (still signature-checked) session working rather than dropping
    // unsaved edits. Revocation isn't enforced until the database is back.
    console.error("[admin] session check failed, using signature only:", error);
    return { sid: payload.sid };
  }
}

export async function isAdmin(): Promise<boolean> {
  return (await getAdminSession()) !== null;
}

/** True when the request comes from a page on this site (Origin matches Host). */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  try {
    return !!origin && !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * Call first in every /api/admin handler. (Middleware also guards these paths, but
 * older Next.js versions had middleware-bypass bugs, so handlers never trust it alone.)
 * Returns a Response to send back when the request must be refused, otherwise null.
 */
export async function requireAdmin(req: Request): Promise<NextResponse | null> {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // CSRF defence in depth on top of SameSite=Strict: writes must come from this site.
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && !sameOrigin(req)) {
    return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  }
  return null;
}
