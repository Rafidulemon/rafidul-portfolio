"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Spinner from "@/app/components/display/Spinner";

/*
 * Admin design kit. Dark-first like the public site: near-black canvas, glassy surfaces with
 * hairline borders, cyan→teal accent, Poppins headings. Light mode uses the slate scale.
 */

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

/** Card / panel surface. */
export const surfaceCls =
  "rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-white/[0.08] dark:bg-white/[0.03] dark:shadow-none";

export const inputCls =
  "w-full rounded-xl border border-slate-300/80 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/15 dark:border-white/[0.12] dark:bg-black/30 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-white/20 dark:focus:border-cyan-400";

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md";
  /** Shows the spinner before the label and disables the button. */
  loading?: boolean;
}) {
  const styles = {
    primary:
      "bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-sm shadow-cyan-500/20 hover:brightness-110 disabled:hover:brightness-100",
    secondary:
      "border border-slate-300/80 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]",
    danger: "bg-red-600 text-white hover:bg-red-500 disabled:hover:bg-red-600",
    ghost: "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06]",
  }[variant];
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-xl font-medium transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-4 py-2 text-sm",
        styles,
        className
      )}
    >
      {loading && <Spinner size="xs" mono label="Working" />}
      {children}
    </button>
  );
}

export function Label({
  children,
  help,
  htmlFor,
  error,
}: {
  children: ReactNode;
  help?: string;
  htmlFor?: string;
  error?: string;
}) {
  return (
    <div className="mb-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-slate-800 dark:text-slate-200">
        {children}
      </label>
      {help && <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{help}</p>}
      {error && <p className="mt-0.5 text-xs font-medium text-red-500">{error}</p>}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx(surfaceCls, "p-5", className)}>{children}</div>;
}

/** Title row at the top of every admin page. */
export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300">
            {eyebrow}
          </div>
        )}
        <h1 className="font-poppins text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

type Tone = "neutral" | "cyan" | "green" | "amber" | "red" | "violet";
const TONES: Record<Tone, string> = {
  neutral: "bg-slate-500/10 text-slate-600 ring-slate-500/20 dark:text-slate-300",
  cyan: "bg-cyan-500/10 text-cyan-700 ring-cyan-500/25 dark:text-cyan-300",
  green: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300",
  amber: "bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-300",
  red: "bg-red-500/10 text-red-700 ring-red-500/25 dark:text-red-300",
  violet: "bg-violet-500/10 text-violet-700 ring-violet-500/25 dark:text-violet-300",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset", TONES[tone], className)}>
      {children}
    </span>
  );
}

/** A row of pill filters, e.g. message status or type. */
export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  counts,
  label,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  counts?: Partial<Record<string, number>>;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const n = counts?.[o.id];
        const active = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.id)}
            className={cx(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition",
              active
                ? "border-cyan-500/60 bg-cyan-500/10 font-medium text-cyan-800 dark:text-cyan-200"
                : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-white/[0.1] dark:text-slate-300 dark:hover:bg-white/[0.05]"
            )}
          >
            {o.label}
            {!!n && <span className={cx("text-xs tabular-nums", active ? "opacity-90" : "text-slate-400")}>{n}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
  href,
  accent,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  href?: string;
  accent?: boolean;
}) {
  const body = (
    <>
      <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</div>
      <div
        className={cx(
          "mt-2 font-poppins text-3xl font-semibold tabular-nums",
          accent ? "bg-gradient-to-r from-cyan-500 to-teal-400 bg-clip-text text-transparent" : "text-slate-900 dark:text-white"
        )}
      >
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</div>}
    </>
  );
  return href ? (
    <a href={href} className={cx(surfaceCls, "block p-5 transition hover:border-cyan-500/50 dark:hover:border-cyan-400/40")}>
      {body}
    </a>
  ) : (
    <div className={cx(surfaceCls, "p-5")}>{body}</div>
  );
}

/** Pass / warn / fail row used by the SEO and security checklists. */
export function CheckRow({
  state,
  title,
  detail,
  href,
}: {
  state: "ok" | "warn" | "fail";
  title: ReactNode;
  detail?: ReactNode;
  /** Makes the whole row a link to where it can be fixed. */
  href?: string;
}) {
  const icon = { ok: "✓", warn: "!", fail: "✕" }[state];
  const tone = {
    ok: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    warn: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
    fail: "bg-red-500/15 text-red-600 dark:text-red-300",
  }[state];
  const body = (
    <>
      <span className={cx("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold", tone)} aria-label={state === "ok" ? "Passed" : state === "warn" ? "Warning" : "Failed"}>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-slate-800 dark:text-slate-100">{title}</div>
        {detail && <div className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{detail}</div>}
      </div>
      {href && <span className="mt-0.5 text-slate-400" aria-hidden>→</span>}
    </>
  );
  return (
    <li>
      {href ? (
        <Link href={href} className="-mx-2 flex gap-3 rounded-lg px-2 py-2.5 transition hover:bg-slate-50 dark:hover:bg-white/[0.03]">
          {body}
        </Link>
      ) : (
        <div className="flex gap-3 py-2.5">{body}</div>
      )}
    </li>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative h-6 w-11 shrink-0 rounded-full transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-500/25",
        checked ? "bg-gradient-to-r from-cyan-500 to-teal-500" : "bg-slate-300 dark:bg-white/[0.12]"
      )}
    >
      <span
        className={cx(
          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all",
          checked ? "left-[22px]" : "left-0.5"
        )}
      />
    </button>
  );
}

export function TagsInput({
  value,
  onChange,
  placeholder,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");
  const add = (raw: string) => {
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((s) => !value.includes(s));
    if (parts.length) onChange([...value, ...parts]);
    setDraft("");
  };
  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-300/80 bg-white p-1.5 transition focus-within:border-cyan-500 focus-within:ring-4 focus-within:ring-cyan-500/15 dark:border-white/[0.12] dark:bg-black/30">
      {value.map((tag) => (
        <span
          key={tag}
          className="flex items-center gap-1 rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-xs text-cyan-800 ring-1 ring-inset ring-cyan-500/20 dark:text-cyan-200"
        >
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            onClick={() => onChange(value.filter((t) => t !== tag))}
            className="text-cyan-700/70 hover:text-red-500 dark:text-cyan-300/70"
          >
            ×
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => {
          if (e.target.value.includes(",")) add(e.target.value);
          else setDraft(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && !draft && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => draft && add(draft)}
        placeholder={value.length ? "" : placeholder}
        className="min-w-[120px] flex-1 bg-transparent px-1.5 py-1 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
      />
    </div>
  );
}

export type Toast = { id: number; type: "success" | "error"; message: string };

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);
  const push = (type: Toast["type"], message: string) => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, type, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), type === "error" ? 7000 : 3500);
  };
  const view = (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-[min(92vw,360px)] flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cx(
            "pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-xl backdrop-blur",
            t.type === "success"
              ? "border-emerald-500/30 bg-white/95 text-emerald-900 dark:bg-[#0b1512]/95 dark:text-emerald-100"
              : "border-red-500/30 bg-white/95 text-red-900 dark:bg-[#1a0b0d]/95 dark:text-red-100"
          )}
        >
          <span aria-hidden className={t.type === "success" ? "text-emerald-500" : "text-red-500"}>
            {t.type === "success" ? "✓" : "!"}
          </span>
          {t.message}
        </div>
      ))}
    </div>
  );
  return { push, view };
}

/** Warns before leaving the page with unsaved edits. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
}

/** Authenticated JSON fetch. 401 sends the user back to the login page. */
export async function api<T = unknown>(
  url: string,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; data: T & { error?: string; issues?: { path: (string | number)[]; message: string }[] } }> {
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (res.status === 401) {
    window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`;
  }
  let data = {} as Awaited<ReturnType<typeof api<T>>>["data"];
  try {
    data = await res.json();
  } catch {
    // empty body
  }
  return { ok: res.ok, status: res.status, data };
}
