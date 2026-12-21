"use client";

/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { cx } from "./ui";

type IconName =
  | "dashboard" | "inbox" | "chart" | "pen" | "folder" | "star" | "layers" | "user" | "phone"
  | "sparkle" | "sliders" | "search" | "shield" | "external" | "sun" | "moon" | "logout" | "menu" | "plus" | "command";

// Outline icons on a 24px grid (stroke 1.8), in the style of the public site's icon set.
const PATHS: Record<IconName, string> = {
  dashboard: "M4 13h6V4H4zM14 20h6v-9h-6zM14 4v4h6V4zM4 20h6v-3H4z",
  inbox: "M4 13l2.5-7h11L20 13M4 13v5a1 1 0 001 1h14a1 1 0 001-1v-5M4 13h4l1.5 2.5h5L16 13h4",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  pen: "M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16zM13.5 6.5l4 4",
  folder: "M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z",
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
  phone: "M5 4h3l2 5-2.5 1.5a11 11 0 005 5L14 13l5 2v3a2 2 0 01-2 2A15 15 0 013 6a2 2 0 012-2",
  sparkle: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18",
  sliders: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4",
  search: "M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4",
  external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5",
  sun: "M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  moon: "M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z",
  logout: "M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 17l-5-5 5-5M5 12h11",
  menu: "M4 6h16M4 12h16M4 18h16",
  plus: "M12 5v14M5 12h14",
  command: "M9 6a3 3 0 10-3 3h12a3 3 0 10-3-3v12a3 3 0 103-3H6a3 3 0 103 3z",
};

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={cx("h-[18px] w-[18px] shrink-0", className)} aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}

type NavItem = { href: string; label: string; icon: IconName; hint?: string };

const NAV: { group: string; items: NavItem[] }[] = [
  {
    group: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: "dashboard" },
      { href: "/admin/messages", label: "Messages", icon: "inbox", hint: "Inbox, hiring leads, replies" },
      { href: "/admin/visitors", label: "Visitors", icon: "chart", hint: "Traffic and referrers" },
    ],
  },
  {
    group: "Content",
    items: [
      { href: "/admin/blogs", label: "Blogs", icon: "pen" },
      { href: "/admin/projects", label: "Projects", icon: "folder" },
      { href: "/admin/skills", label: "Skills", icon: "star" },
      { href: "/admin/services", label: "Services", icon: "layers" },
    ],
  },
  {
    group: "Profile",
    items: [
      { href: "/admin/about", label: "About", icon: "user", hint: "Bio, experience, education" },
      { href: "/admin/contact", label: "Contact details", icon: "phone", hint: "Email, socials, availability" },
      { href: "/admin/info", label: "My information (AI)", icon: "sparkle", hint: "What the AI assistant knows" },
    ],
  },
  {
    group: "Site",
    items: [
      { href: "/admin/settings", label: "Site settings", icon: "sliders", hint: "Stats, roles, languages, suggested questions" },
      { href: "/admin/seo", label: "SEO & search", icon: "search", hint: "Google titles, share image, verification" },
      { href: "/admin/security", label: "Security", icon: "shield", hint: "Sessions and sign-in activity" },
    ],
  },
];

const ALL_ITEMS = NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group })));

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  // The resolved theme is unknown on the server, so only show theme-dependent UI after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";

  // Unread-message badge; refreshed on every navigation inside the panel.
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    let live = true;
    fetch("/api/admin/messages?status=new")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => live && d?.counts && setUnread(d.counts.new ?? 0))
      .catch(() => {});
    const onUnread = (e: Event) => setUnread((e as CustomEvent<number>).detail ?? 0);
    window.addEventListener("messages-unread", onUnread);
    return () => {
      live = false;
      window.removeEventListener("messages-unread", onUnread);
    };
  }, [path]);

  // Ctrl/Cmd+K opens the jump menu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => setOpen(false), [path]);

  const logout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }, []);

  const isActive = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  const current = ALL_ITEMS.filter((i) => isActive(i.href)).sort((a, b) => b.href.length - a.href.length)[0];

  const nav = (
    <nav className="flex h-full flex-col" aria-label="Admin">
      <Link href="/admin" className="flex items-center gap-3 px-5 pb-4 pt-5">
        <span className="relative h-9 w-9 shrink-0">
          <span className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-cyan-400 to-teal-400" aria-hidden />
          <img src="/icon.png" alt="" className="relative h-full w-full rounded-full border-2 border-white object-cover dark:border-[#0a0d13]" />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-poppins text-sm font-semibold text-slate-900 dark:text-white">Rafid&apos;s admin</span>
          <span className="block text-xs text-slate-500 dark:text-slate-400">Portfolio control room</span>
        </span>
      </Link>

      <button
        type="button"
        onClick={() => setPalette(true)}
        className="mx-3 mb-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-500 transition hover:border-slate-300 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-400 dark:hover:border-white/[0.16]"
      >
        <Icon name="search" className="h-4 w-4" />
        Jump to…
        <kbd className="ml-auto rounded-md border border-slate-200 px-1.5 text-[10px] font-medium text-slate-400 dark:border-white/[0.1]">Ctrl K</kbd>
      </button>

      <div className="scrollbar-hidden flex-1 space-y-5 overflow-y-auto px-3 pb-3">
        {NAV.map((g) => (
          <div key={g.group}>
            <div className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">{g.group}</div>
            <ul className="space-y-0.5">
              {g.items.map((item) => {
                const active = isActive(item.href) && current?.href === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cx(
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition",
                        active
                          ? "bg-cyan-500/10 font-medium text-cyan-800 dark:bg-white/[0.06] dark:text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-100"
                      )}
                    >
                      {active && (
                        <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-gradient-to-b from-cyan-400 to-teal-400" aria-hidden />
                      )}
                      <Icon
                        name={item.icon}
                        className={active ? "text-cyan-600 dark:text-cyan-300" : "text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300"}
                      />
                      <span className="truncate">{item.label}</span>
                      {item.href === "/admin/messages" && unread > 0 && (
                        <span className="ml-auto rounded-full bg-gradient-to-r from-cyan-500 to-teal-500 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white" aria-label={`${unread} unread`}>
                          {unread}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-200 p-3 dark:border-white/[0.06]">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-600 transition hover:bg-red-500/10 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400"
        >
          <Icon name="logout" /> Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 border-r border-slate-200 bg-white/80 backdrop-blur dark:border-white/[0.06] dark:bg-[#0a0d13] min-[1024px]:block">
        {nav}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 min-[1024px]:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <aside
            className="absolute left-0 top-0 h-full w-72 bg-white shadow-2xl dark:bg-[#0a0d13]"
            onClick={(e) => e.stopPropagation()}
          >
            {nav}
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200/80 bg-slate-50/80 px-4 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#07090d]/80 md:px-8">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="-ml-1 rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-white/[0.06] min-[1024px]:hidden"
          >
            <Icon name="menu" />
          </button>
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden text-slate-400 sm:inline md:inline">{current?.group ?? "Admin"}</span>
            <span className="hidden text-slate-300 dark:text-slate-600 md:inline" aria-hidden>/</span>
            <span className="truncate font-medium text-slate-800 dark:text-slate-100">{current?.label ?? "Admin"}</span>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPalette(true)}
              aria-label="Jump to (Ctrl K)"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-200/60 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white min-[1024px]:hidden"
            >
              <Icon name="search" />
            </button>
            <button
              type="button"
              onClick={() => setTheme(dark ? "light" : "dark")}
              aria-label={mounted ? (dark ? "Switch to light theme" : "Switch to dark theme") : "Switch theme"}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-200/60 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <Icon name={dark ? "sun" : "moon"} />
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            >
              View site <Icon name="external" className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>
        <main className="px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>

      {palette && (
        <CommandPalette
          onClose={() => setPalette(false)}
          onRun={(action) => {
            setPalette(false);
            if (action === "logout") logout();
            else if (action === "theme") setTheme(dark ? "light" : "dark");
            else if (action.startsWith("http") || action === "/") window.open(action, "_blank", "noopener");
            else router.push(action);
          }}
          dark={dark}
        />
      )}
    </div>
  );
}

function CommandPalette({
  onClose,
  onRun,
  dark,
}: {
  onClose: () => void;
  onRun: (action: string) => void;
  dark: boolean;
}) {
  const [q, setQ] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);

  const commands = useMemo(
    () => [
      ...ALL_ITEMS.map((i) => ({ id: i.href, label: i.label, hint: i.hint ?? i.group, icon: i.icon })),
      { id: "/admin/blogs/new", label: "Write a new post", hint: "Blogs", icon: "plus" as IconName },
      { id: "/", label: "Open the public site", hint: "New tab", icon: "external" as IconName },
      { id: "theme", label: dark ? "Switch to light theme" : "Switch to dark theme", hint: "Appearance", icon: (dark ? "sun" : "moon") as IconName },
      { id: "logout", label: "Sign out", hint: "End this session", icon: "logout" as IconName },
    ],
    [dark]
  );
  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return term ? commands.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(term)) : commands;
  }, [q, commands]);
  useEffect(() => setIndex(0), [q]);

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Jump to"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/[0.1] dark:bg-[#0c1017]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          else if (e.key === "ArrowDown") {
            e.preventDefault();
            setIndex((i) => Math.min(results.length - 1, i + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setIndex((i) => Math.max(0, i - 1));
          } else if (e.key === "Enter" && results[index]) {
            e.preventDefault();
            onRun(results[index].id);
          }
        }}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 dark:border-white/[0.08]">
          <Icon name="search" className="text-slate-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Jump to a page or action…"
            aria-label="Search admin pages"
            className="h-12 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <kbd className="rounded-md border border-slate-200 px-1.5 text-[10px] text-slate-400 dark:border-white/[0.1]">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox" aria-label="Results">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-slate-500">Nothing matches “{q}”.</li>}
          {results.map((c, i) => (
            <li key={c.id} role="option" aria-selected={i === index}>
              <button
                type="button"
                onMouseEnter={() => setIndex(i)}
                onClick={() => onRun(c.id)}
                className={cx(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition",
                  i === index ? "bg-cyan-500/10 text-slate-900 dark:bg-white/[0.06] dark:text-white" : "text-slate-700 dark:text-slate-300"
                )}
              >
                <Icon name={c.icon} className={i === index ? "text-cyan-600 dark:text-cyan-300" : "text-slate-400"} />
                <span className="font-medium">{c.label}</span>
                <span className="ml-auto truncate pl-3 text-xs text-slate-400">{c.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
