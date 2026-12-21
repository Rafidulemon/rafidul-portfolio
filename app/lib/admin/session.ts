// Edge-safe (Web Crypto only) so the same code runs in middleware and route handlers.

// "__Host-" makes browsers refuse the cookie unless it is Secure, host-only and Path=/, so a
// sibling subdomain can never set or overwrite it. Plain HTTP on localhost can't use the prefix.
export const SESSION_COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-admin_session" : "admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

const encoder = new TextEncoder();

const secretMaterial = () => {
  if (process.env.ADMIN_SESSION_SECRET) return process.env.ADMIN_SESSION_SECRET;
  // Fallback so sign-in works out of the box: derived from the admin credentials, so changing
  // them signs every session out. Weaker than a random secret: anyone holding a session token
  // could test password guesses against its signature offline. Admin → Security flags this.
  if (process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD) {
    return `derived:${process.env.ADMIN_USERNAME}:${process.env.ADMIN_PASSWORD}`;
  }
  return null;
};

const toB64Url = (bytes: ArrayBuffer | Uint8Array) => {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let bin = "";
  arr.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromB64Url = (s: string) => {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

const hmacKey = async (usage: "sign" | "verify") => {
  const secret = secretMaterial();
  if (!secret) return null;
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    [usage]
  );
};

export const hasSessionSecret = () => Boolean(process.env.ADMIN_SESSION_SECRET);

export type SessionPayload = { sub: "admin"; sid?: string; iat: number; exp: number };

/** A random, unguessable session id (base64url, 256 bits). */
export function newSessionId(): string {
  return toB64Url(crypto.getRandomValues(new Uint8Array(32)));
}

export async function createSessionToken(sid?: string): Promise<string | null> {
  const key = await hmacKey("sign");
  if (!key) return null;
  const now = Math.floor(Date.now() / 1000);
  const payload = toB64Url(
    encoder.encode(
      JSON.stringify({ sub: "admin", ...(sid && { sid }), iat: now, exp: now + SESSION_TTL_SECONDS })
    )
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return `${payload}.${toB64Url(sig)}`;
}

/** Checks the signature and expiry. Returns the payload, or null when the token is not valid. */
export async function readSessionToken(token: string | undefined | null): Promise<SessionPayload | null> {
  if (!token || token.length > 1000) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  try {
    const key = await hmacKey("verify");
    if (!key) return null;
    // crypto.subtle.verify compares in constant time.
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      fromB64Url(sig),
      encoder.encode(payload)
    );
    if (!valid) return null;
    const data = JSON.parse(new TextDecoder().decode(fromB64Url(payload)));
    const ok = data.sub === "admin" && typeof data.exp === "number" && data.exp > Date.now() / 1000;
    return ok ? (data as SessionPayload) : null;
  } catch {
    return null;
  }
}

/** Signature and expiry only (used by middleware, which can't reach the database cheaply). */
export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  return (await readSessionToken(token)) !== null;
}
