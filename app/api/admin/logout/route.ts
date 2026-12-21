import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, readSessionToken } from "@/app/lib/admin/session";
import { revokeSession } from "@/app/lib/admin/sessions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  // Revoke server-side too, so a copied cookie stops working the moment you sign out.
  const payload = await readSessionToken(cookies().get(SESSION_COOKIE)?.value);
  if (payload?.sid) await revokeSession(payload.sid).catch((e) => console.error("[admin] revoke failed:", e));

  const res = NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return res;
}
