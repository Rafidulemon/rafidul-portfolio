"use client";

import { useCallback, useEffect, useState } from "react";
import { PageLoader } from "@/app/components/display/Spinner";
import { Badge, Button, Card, CheckRow, PageHeader, StatTile, api, cx, useToasts } from "./ui";

type Session = {
  id: string;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
  ip: string;
  user_agent: string;
  current: boolean;
};
type Attempt = { ip: string; user_agent: string; ok: boolean; reason: string; created_at: string };
type Checks = {
  sessionSecret: boolean;
  strongPassword: boolean;
  uncommonUsername: boolean;
  https: boolean;
  publicEmailSecret: boolean;
};
type Data = { sessions: Session[]; attempts: Attempt[]; failed24: number; failed30: number; checks: Checks };

/** "Mozilla/5.0 (Windows NT 10.0…) Chrome/131" → "Chrome on Windows". */
function device(ua: string) {
  if (!ua) return "Unknown device";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : /curl|python|node|axios|go-http/i.test(ua)
              ? "Script"
              : "Browser";
  const os = /Windows/.test(ua)
    ? "Windows"
    : /iPhone|iPad/.test(ua)
      ? "iOS"
      : /Android/.test(ua)
        ? "Android"
        : /Mac OS X/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "";
  return os ? `${browser} on ${os}` : browser;
}

const ago = (iso: string) => {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 90) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

export default function SecurityAdmin() {
  const { push, view: toasts } = useToasts();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const res = await api<Data>("/api/admin/security");
    if (res.ok) {
      setData(res.data);
      setError("");
    } else setError(res.data.error || "Could not load security data");
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const act = async (body: object, key: string, done: string) => {
    setBusy(key);
    const res = await api<{ revoked?: number }>("/api/admin/security", { method: "POST", body: JSON.stringify(body) });
    setBusy("");
    if (res.ok) {
      push("success", res.data.revoked !== undefined ? `${done} (${res.data.revoked})` : done);
      load();
    } else push("error", res.data.error || "Something went wrong");
  };

  if (error) {
    return (
      <Card>
        <p className="text-red-500">{error}</p>
      </Card>
    );
  }
  if (!data) return <PageLoader label="Loading…" />;

  const c = data.checks;
  const others = data.sessions.filter((s) => !s.current).length;
  const issues = [!c.sessionSecret, !c.strongPassword, !c.uncommonUsername, c.publicEmailSecret].filter(Boolean).length;

  return (
    <div className="mx-auto max-w-5xl">
      {toasts}
      <PageHeader
        eyebrow="Site"
        title="Security"
        description="Who is signed in to this admin, recent sign-in attempts, and how the sign-in is configured."
        actions={
          others > 0 && (
            <Button variant="danger" loading={busy === "others"} onClick={() => act({ action: "revoke_others" }, "others", "Signed out other devices")}>
              Sign out other devices
            </Button>
          )
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatTile label="Active sessions" value={data.sessions.length} hint={others ? `${others} on other devices` : "Only this device"} />
        <StatTile
          label="Failed sign-ins (24 h)"
          value={data.failed24}
          hint={`${data.failed30} in the last 30 days · 5 per IP every 15 min, then blocked`}
        />
        <StatTile label="Setup checks" value={issues ? `${issues} to fix` : "All good"} accent={!issues} hint="See the checklist below" />
      </div>

      <div className="mt-6 grid gap-6 min-[1024px]:grid-cols-[1.2fr_1fr]">
        <Card className="p-0">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-white/[0.06]">
            <h2 className="font-poppins font-semibold text-slate-900 dark:text-white">Signed-in devices</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Sessions last 12 hours. Signing out ends a session everywhere, even if its cookie was copied.</p>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {data.sessions.map((s) => (
              <li key={s.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                    {device(s.user_agent)}
                    {s.current && <Badge tone="cyan">This device</Badge>}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                    {s.ip || "Unknown IP"} · signed in {ago(s.created_at)} · active {ago(s.last_seen_at)}
                  </div>
                </div>
                {!s.current && (
                  <Button size="sm" loading={busy === s.id} onClick={() => act({ action: "revoke", id: s.id }, s.id, "Session signed out")}>
                    Sign out
                  </Button>
                )}
              </li>
            ))}
            {data.sessions.length === 0 && <li className="px-5 py-6 text-sm text-slate-500">No active sessions.</li>}
          </ul>
        </Card>

        <Card>
          <h2 className="font-poppins font-semibold text-slate-900 dark:text-white">Setup checklist</h2>
          <ul className="mt-1 divide-y divide-slate-100 dark:divide-white/[0.06]">
            <CheckRow
              state={c.sessionSecret ? "ok" : "fail"}
              title="Random session secret"
              detail={
                c.sessionSecret
                  ? "ADMIN_SESSION_SECRET is set."
                  : "Set ADMIN_SESSION_SECRET in Vercel to a random 32+ character value. Without it, session cookies are signed with a key made from your password, so a leaked cookie could be used to guess the password offline."
              }
            />
            <CheckRow
              state={c.strongPassword ? "ok" : "warn"}
              title="Strong password"
              detail={c.strongPassword ? "At least 16 characters with good variety." : "Use 16+ random characters from a password manager."}
            />
            <CheckRow
              state={c.uncommonUsername ? "ok" : "warn"}
              title="Uncommon username"
              detail={c.uncommonUsername ? "Not a default like “admin”." : "“admin” and similar are the first names guessers try."}
            />
            <CheckRow
              state={c.publicEmailSecret ? "warn" : "ok"}
              title="Email password kept server-side"
              detail={
                c.publicEmailSecret
                  ? "Rename NEXT_PUBLIC_EMAIL_PASS to EMAIL_SERVER_PASS (and NEXT_PUBLIC_EMAIL_USER to EMAIL_SERVER_USER) in Vercel. It isn't in the browser code today, but the NEXT_PUBLIC_ prefix means any future client code that reads it would publish it."
                  : "No email secret uses the public NEXT_PUBLIC_ prefix."
              }
            />
            <CheckRow
              state={c.https ? "ok" : "warn"}
              title="Secure cookie over HTTPS"
              detail={c.https ? "Cookie is Secure, HttpOnly, SameSite=Strict and __Host- prefixed." : "Local development: the cookie isn't marked Secure here. Production is."}
            />
          </ul>
        </Card>
      </div>

      <Card className="mt-6 p-0">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-white/[0.06]">
          <h2 className="font-poppins font-semibold text-slate-900 dark:text-white">Recent sign-in attempts</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">The last 30. Kept for 90 days.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-5 py-2.5 font-medium">Result</th>
                <th className="px-5 py-2.5 font-medium">When</th>
                <th className="px-5 py-2.5 font-medium">IP</th>
                <th className="px-5 py-2.5 font-medium">Device</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {data.attempts.map((a, i) => (
                <tr key={`${a.created_at}-${i}`} className={cx(!a.ok && "bg-red-500/[0.03]")}>
                  <td className="px-5 py-2.5">{a.ok ? <Badge tone="green">Signed in</Badge> : <Badge tone="red">Failed</Badge>}</td>
                  <td className="whitespace-nowrap px-5 py-2.5 text-slate-600 dark:text-slate-300" title={new Date(a.created_at).toLocaleString()}>
                    {ago(a.created_at)}
                  </td>
                  <td className="px-5 py-2.5 font-mono text-xs text-slate-600 dark:text-slate-300">{a.ip || "?"}</td>
                  <td className="px-5 py-2.5 text-slate-600 dark:text-slate-300">{device(a.user_agent)}</td>
                </tr>
              ))}
              {data.attempts.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-6 text-center text-slate-500">
                    No sign-in attempts recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
