import { createHash } from "node:crypto";
import { dbEnabled, ensureSchema, sql } from "../db";
import { SESSION_TTL_SECONDS } from "./session";

/*
 * Server-side admin sessions and the sign-in audit log (Postgres).
 * The cookie holds a signed random session id; only its SHA-256 is stored, so a database leak
 * alone can't be turned into a working cookie.
 */

const hashId = (sid: string) => createHash("sha256").update(sid).digest("hex");

/** How often last_seen_at is refreshed, so admin requests don't all write to the database. */
const TOUCH_EVERY_MS = 5 * 60_000;

export async function createSession(sid: string, ip: string, userAgent: string) {
  await ensureSchema();
  await sql`insert into admin_sessions (id, expires_at, ip, user_agent)
    values (${hashId(sid)}, now() + ${SESSION_TTL_SECONDS}::int * interval '1 second', ${ip}, ${userAgent})`;
}

/**
 * True when the session exists, isn't revoked and hasn't expired.
 * Throws when the database can't be reached (the caller decides what to do).
 */
export async function sessionActive(sid: string): Promise<boolean> {
  await ensureSchema();
  const id = hashId(sid);
  const rows = await sql`select last_seen_at from admin_sessions
    where id = ${id} and revoked_at is null and expires_at > now()`;
  if (!rows.length) return false;
  if (Date.now() - new Date(rows[0].last_seen_at).getTime() > TOUCH_EVERY_MS) {
    await sql`update admin_sessions set last_seen_at = now() where id = ${id}`;
  }
  return true;
}

export async function revokeSession(sid: string) {
  if (!dbEnabled) return;
  await ensureSchema();
  await sql`update admin_sessions set revoked_at = now() where id = ${hashId(sid)} and revoked_at is null`;
}

/** Revoke by row id (from the Security page). */
export async function revokeSessionById(id: string) {
  await ensureSchema();
  const rows = await sql`update admin_sessions set revoked_at = now()
    where id = ${id} and revoked_at is null returning id`;
  return rows.length > 0;
}

/** Signs out every other device. */
export async function revokeOtherSessions(currentSid: string) {
  await ensureSchema();
  const rows = await sql`update admin_sessions set revoked_at = now()
    where id <> ${hashId(currentSid)} and revoked_at is null and expires_at > now() returning id`;
  return rows.length;
}

export async function listSessions(currentSid: string | null) {
  await ensureSchema();
  const current = currentSid ? hashId(currentSid) : "";
  const rows = await sql`select id, created_at, last_seen_at, expires_at, ip, user_agent from admin_sessions
    where revoked_at is null and expires_at > now() order by last_seen_at desc limit 50`;
  return rows.map((r) => ({
    id: r.id as string,
    created_at: new Date(r.created_at).toISOString(),
    last_seen_at: new Date(r.last_seen_at).toISOString(),
    expires_at: new Date(r.expires_at).toISOString(),
    ip: r.ip as string,
    user_agent: r.user_agent as string,
    current: r.id === current,
  }));
}

// ---- Sign-in attempts -------------------------------------------------------------------

export async function recordAttempt(ip: string, userAgent: string, ok: boolean, reason = "") {
  await ensureSchema();
  await sql`insert into admin_login_attempts (ip, user_agent, ok, reason) values (${ip}, ${userAgent}, ${ok}, ${reason})`;
}

/** Limits, all shared across server instances (unlike the in-memory limiter). */
const PER_IP_15M = 5;
const PER_IP_24H = 20;
const ALL_IPS_1H = 100; // a distributed guessing run; briefly blocks everyone, including the owner

/** Whether this IP may try to sign in now. */
export async function loginAllowed(ip: string): Promise<{ ok: true } | { ok: false; retryAfter: number }> {
  await ensureSchema();
  const [r] = await sql`select
      count(*) filter (where ip = ${ip} and created_at > now() - interval '15 minutes')::int as ip15,
      extract(epoch from min(created_at) filter (where ip = ${ip} and created_at > now() - interval '15 minutes'))::float as ip15_first,
      count(*) filter (where ip = ${ip})::int as ip24,
      extract(epoch from min(created_at) filter (where ip = ${ip}))::float as ip24_first,
      count(*) filter (where created_at > now() - interval '1 hour')::int as all60,
      extract(epoch from min(created_at) filter (where created_at > now() - interval '1 hour'))::float as all60_first
    from admin_login_attempts
    where not ok and created_at > now() - interval '24 hours'`;
  const now = Date.now() / 1000;
  const wait = (first: number | null, windowS: number) => Math.max(1, Math.ceil((first ?? now) + windowS - now));
  if (r.ip15 >= PER_IP_15M) return { ok: false, retryAfter: wait(r.ip15_first, 15 * 60) };
  if (r.ip24 >= PER_IP_24H) return { ok: false, retryAfter: wait(r.ip24_first, 24 * 3600) };
  if (r.all60 >= ALL_IPS_1H) return { ok: false, retryAfter: wait(r.all60_first, 3600) };
  return { ok: true };
}

export async function recentAttempts(limit = 30) {
  await ensureSchema();
  const rows = await sql`select ip, user_agent, ok, reason, created_at from admin_login_attempts
    order by created_at desc limit ${limit}`;
  const [c] = await sql`select
      count(*) filter (where not ok and created_at > now() - interval '24 hours')::int as failed24,
      count(*) filter (where not ok and created_at > now() - interval '30 days')::int as failed30
    from admin_login_attempts`;
  return {
    attempts: rows.map((r) => ({
      ip: r.ip as string,
      user_agent: r.user_agent as string,
      ok: r.ok as boolean,
      reason: r.reason as string,
      created_at: new Date(r.created_at).toISOString(),
    })),
    failed24: c.failed24 as number,
    failed30: c.failed30 as number,
  };
}

/** Housekeeping: drop old audit rows and dead sessions. */
export async function pruneAuthTables() {
  await ensureSchema();
  await sql`delete from admin_login_attempts where created_at < now() - interval '90 days'`;
  await sql`delete from admin_sessions where expires_at < now() - interval '30 days'`;
}
