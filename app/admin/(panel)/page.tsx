import Link from "next/link";
import { dbEnabled, ensureSchema, sql } from "@/app/lib/db";
import { contentStatus, getContent } from "@/app/lib/content/store";
import { listPosts } from "@/app/lib/blog/store";
import { hasLlm } from "@/app/lib/ai/llm";
import { mailConfig } from "@/app/lib/mail";
import { isStorageConfigured } from "@/app/lib/storage";
import { hasSessionSecret } from "@/app/lib/admin/session";
import { SECTIONS, SECTION_ORDER } from "../_components/specs";
import { Badge, CheckRow, PageHeader, StatTile, surfaceCls } from "../_components/ui";

export const dynamic = "force-dynamic";

const LEADS = ["hiring", "freelance", "collaboration"];

async function overview() {
  await ensureSchema();
  const [[m], recent, [v], days, [f]] = await Promise.all([
    sql`select
        count(*) filter (where status = 'new')::int as unread,
        count(*) filter (where intent = any(${LEADS}::text[]) and created_at > now() - interval '30 days')::int as leads30,
        count(*) filter (where intent = any(${LEADS}::text[]) and status = 'new')::int as unread_leads
      from messages`,
    sql`select id, name, subject, intent, status, created_at from messages
        where status <> 'archived' order by created_at desc limit 5`,
    sql`select
        count(distinct visitor_id) filter (where created_at > now() - interval '7 days')::int as visitors7,
        count(distinct visitor_id) filter (where created_at <= now() - interval '7 days')::int as visitors_prev7,
        count(*) filter (where created_at > now() - interval '7 days')::int as views7
      from page_views where created_at > now() - interval '14 days'`,
    sql`select to_char(date_trunc('day', created_at), 'YYYY-MM-DD') d, count(distinct visitor_id)::int n
        from page_views where created_at > now() - interval '14 days' group by 1 order by 1`,
    sql`select count(*) filter (where not ok and created_at > now() - interval '24 hours')::int as failed24
        from admin_login_attempts`,
  ]);
  return {
    unread: m.unread as number,
    leads30: m.leads30 as number,
    unreadLeads: m.unread_leads as number,
    recent: recent.map((r) => ({
      id: r.id as string,
      name: r.name as string,
      subject: r.subject as string,
      intent: r.intent as string,
      status: r.status as string,
      created_at: new Date(r.created_at).toISOString(),
    })),
    visitors7: v.visitors7 as number,
    visitorsPrev7: v.visitors_prev7 as number,
    views7: v.views7 as number,
    days: days.map((d) => ({ d: d.d as string, n: d.n as number })),
    failed24: f.failed24 as number,
  };
}

/** Last 14 days, with zero-visitor days filled in. */
function series(days: { d: string; n: number }[]) {
  const map = new Map(days.map((x) => [x.d, x.n]));
  return Array.from({ length: 14 }, (_, i) => {
    const date = new Date(Date.now() - (13 - i) * 86_400_000).toISOString().slice(0, 10);
    return { d: date, n: map.get(date) ?? 0 };
  });
}

const when = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" });

export default async function DashboardPage() {
  let status: Record<string, string> = {};
  let posts: Awaited<ReturnType<typeof listPosts>> = [];
  let data: Awaited<ReturnType<typeof overview>> | null = null;
  let dbError = "";
  try {
    [status, posts, data] = await Promise.all([contentStatus(), listPosts(), overview()]);
  } catch (error) {
    console.error("[admin] dashboard:", error);
    dbError = "Could not reach the database. Check DATABASE_URL.";
  }
  const [seo, contact] = await Promise.all([getContent("seo"), getContent("contact")]);

  const published = posts.filter((p) => p.status === "published").length;
  const drafts = posts.length - published;
  const profiles = contact.socials.filter((s) => /^https:\/\//.test(s.url)).length + seo.person.other_profiles.length;
  const delta = data ? data.visitors7 - data.visitorsPrev7 : 0;
  const bars = data ? series(data.days) : [];
  const peak = Math.max(1, ...bars.map((b) => b.n));

  // Things worth a look, most important first.
  const attention: { state: "warn" | "fail"; title: string; detail: string; href: string }[] = [];
  if (data?.unreadLeads)
    attention.push({ state: "fail", title: `${data.unreadLeads} unread hiring or project lead${data.unreadLeads === 1 ? "" : "s"}`, detail: "Reply while they're warm.", href: "/admin/messages" });
  if (!hasSessionSecret())
    attention.push({ state: "fail", title: "Set ADMIN_SESSION_SECRET", detail: "Sessions are signed with a key derived from your password.", href: "/admin/security" });
  if (data?.failed24)
    attention.push({ state: "warn", title: `${data.failed24} failed sign-in${data.failed24 === 1 ? "" : "s"} in 24 hours`, detail: "Check where they came from.", href: "/admin/security" });
  if (!seo.verification.bing)
    attention.push({ state: "warn", title: "Verify the site in Bing Webmaster Tools", detail: "Bing feeds ChatGPT search and Copilot.", href: "/admin/seo" });
  if (profiles < 4)
    attention.push({ state: "warn", title: `Only ${profiles} profiles link to you`, detail: "Add more in SEO → Other profiles.", href: "/admin/seo" });
  if (process.env.NEXT_PUBLIC_EMAIL_PASS)
    attention.push({ state: "warn", title: "Rename NEXT_PUBLIC_EMAIL_PASS", detail: "Keep the email password out of public env names.", href: "/admin/security" });

  const system = [
    { label: "Database", ok: dbEnabled && !dbError },
    { label: "AI assistant", ok: hasLlm() },
    { label: "Email", ok: !!mailConfig() },
    { label: "Media storage", ok: isStorageConfigured() },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        eyebrow="Overview"
        title="Welcome back, Rafid"
        description="What's happening on your portfolio, and what needs you."
        actions={
          <>
            <Link
              href="/admin/blogs/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-cyan-500/20 transition hover:brightness-110"
            >
              + Write a post
            </Link>
          </>
        }
      />

      {(!dbEnabled || dbError) && (
        <div className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
          {dbError || "DATABASE_URL is not set, so edits cannot be saved."}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 min-[1024px]:grid-cols-4">
        <StatTile label="Unread messages" value={data?.unread ?? "–"} hint={data?.unreadLeads ? `${data.unreadLeads} are leads` : "Inbox"} href="/admin/messages" accent={!!data?.unread} />
        <StatTile label="Leads · 30 days" value={data?.leads30 ?? "–"} hint="Hiring, freelance and collaboration" href="/admin/messages" />
        <StatTile
          label="Visitors · 7 days"
          value={data?.visitors7 ?? "–"}
          hint={data ? `${delta >= 0 ? "▲" : "▼"} ${Math.abs(delta)} vs previous week · ${data.views7} views` : undefined}
          href="/admin/visitors"
        />
        <StatTile label="Blog posts" value={published} hint={`published · ${drafts} draft${drafts === 1 ? "" : "s"}`} href="/admin/blogs" />
      </div>

      <div className="mt-6 grid gap-6 min-[1024px]:grid-cols-[1.4fr_1fr]">
        <div className={`${surfaceCls} p-5`}>
          <div className="flex items-baseline justify-between">
            <h2 className="font-poppins font-semibold text-slate-900 dark:text-white">Visitors, last 14 days</h2>
            <Link href="/admin/visitors" className="text-xs text-cyan-700 hover:underline dark:text-cyan-300">
              Full analytics →
            </Link>
          </div>
          {bars.length ? (
            <div className="mt-5 flex h-40 items-end gap-1.5" role="img" aria-label={`Daily visitors: ${bars.map((b) => b.n).join(", ")}`}>
              {bars.map((b) => (
                <div key={b.d} className="group relative flex h-full flex-1 flex-col justify-end">
                  <div
                    className="rounded-t-md bg-gradient-to-t from-cyan-500/70 to-teal-400/90 transition group-hover:from-cyan-400 group-hover:to-teal-300"
                    style={{ height: `${Math.max(3, (b.n / peak) * 100)}%` }}
                  />
                  <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition group-hover:opacity-100">
                    {b.n} · {when(b.d)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 text-sm text-slate-500">No visits recorded yet.</p>
          )}
          {bars.length > 0 && (
            <div className="mt-2 flex justify-between text-[10px] text-slate-400">
              <span>{when(bars[0].d)}</span>
              <span>Today</span>
            </div>
          )}
        </div>

        <div className={`${surfaceCls} p-5`}>
          <h2 className="font-poppins font-semibold text-slate-900 dark:text-white">Needs attention</h2>
          {attention.length ? (
            <ul className="mt-1 divide-y divide-slate-100 dark:divide-white/[0.06]">
              {attention.map((a) => (
                <CheckRow key={a.title} state={a.state} title={a.title} detail={a.detail} href={a.href} />
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500">All clear. Nothing needs you right now.</p>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 min-[1024px]:grid-cols-[1.4fr_1fr]">
        <div className={`${surfaceCls} p-0`}>
          <div className="flex items-baseline justify-between border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
            <h2 className="font-poppins font-semibold text-slate-900 dark:text-white">Latest messages</h2>
            <Link href="/admin/messages" className="text-xs text-cyan-700 hover:underline dark:text-cyan-300">
              Open inbox →
            </Link>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {(data?.recent ?? []).map((m) => (
              <li key={m.id}>
                <Link href={`/admin/messages?id=${m.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50 dark:hover:bg-white/[0.03]">
                  {m.status === "new" && <span className="h-2 w-2 shrink-0 rounded-full bg-cyan-500" aria-label="Unread" />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">{m.name}</span>
                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{m.subject}</span>
                  </span>
                  {LEADS.includes(m.intent) && <Badge tone="violet">{m.intent}</Badge>}
                  <span className="shrink-0 text-xs text-slate-400">{when(m.created_at)}</span>
                </Link>
              </li>
            ))}
            {data && data.recent.length === 0 && <li className="px-5 py-6 text-sm text-slate-500">No messages yet.</li>}
          </ul>
        </div>

        <div className={`${surfaceCls} p-5`}>
          <h2 className="font-poppins font-semibold text-slate-900 dark:text-white">System</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {system.map((s) => (
              <li key={s.label} className="flex items-center gap-2 rounded-xl border border-slate-100 px-3 py-2 text-sm dark:border-white/[0.06]">
                <span className={`h-2 w-2 rounded-full ${s.ok ? "bg-emerald-500 shadow-[0_0_8px] shadow-emerald-500/60" : "bg-amber-500"}`} aria-hidden />
                <span className="text-slate-700 dark:text-slate-300">{s.label}</span>
                <span className="sr-only">{s.ok ? "working" : "not configured"}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            {[
              ["SEO & search", "/admin/seo"],
              ["Site settings", "/admin/settings"],
              ["Security", "/admin/security"],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-slate-700 transition hover:border-cyan-500/60 hover:text-cyan-700 dark:border-white/[0.1] dark:text-slate-300 dark:hover:text-cyan-300"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <h2 className="mb-3 mt-10 font-poppins text-lg font-semibold text-slate-900 dark:text-white">Site content</h2>
      <div className="grid gap-4 md:grid-cols-2 min-[1024px]:grid-cols-3">
        {SECTION_ORDER.map((key) => {
          const spec = SECTIONS[key];
          const updated = status[key];
          return (
            <Link key={key} href={`/admin/${key}`} className={`${surfaceCls} group block p-5 transition hover:border-cyan-500/50 dark:hover:border-cyan-400/40`}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-slate-900 group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-300">{spec.title}</h3>
                {updated ? <Badge tone="green">Customised</Badge> : <Badge>Original</Badge>}
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{spec.description}</p>
              {updated && <p className="mt-2 text-xs text-slate-500">Last saved {when(updated)}</p>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
