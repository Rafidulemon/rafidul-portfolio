"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MdClose, MdKeyboardArrowDown, MdLockOutline, MdSend } from "react-icons/md";

export type SentContact = { name: string; email: string; company: string; role: string };

type Field = "name" | "email" | "company" | "role" | "note";

const inputCls =
  "mt-1 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/15 aria-[invalid=true]:border-amber-500 dark:border-white/15 dark:bg-black/40 dark:text-white";

/** "Send the transcript": a bottom sheet on phones, a centred dialog on larger screens. */
export default function FinishDialog({
  open,
  onClose,
  transcript,
  firstName,
  onSent,
}: {
  open: boolean;
  onClose: () => void;
  transcript: { q: string; a: string }[];
  firstName: string;
  onSent: (contact: SentContact, recap: { summary: string; topics: string[] }) => void;
}) {
  const reduce = useReducedMotion();
  const [form, setForm] = useState({ name: "", email: "", company: "", role: "", note: "", website: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [serverError, setServerError] = useState("");
  const [sending, setSending] = useState(false);
  const [preview, setPreview] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  // Focus in, lock the page behind, and give focus back on close.
  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => firstRef.current?.focus(), 60);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prev;
      returnFocus.current?.focus?.();
    };
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && !sending) {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !dialogRef.current) return;
    // Keep keyboard focus inside the dialog.
    const items = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([tabindex='-1']), textarea, summary, a[href]")
    ).filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const set = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (k in errors) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Partial<Record<Field, string>> = {};
    if (!form.name.trim()) next.name = "Please add your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Please enter a valid email address.";
    setErrors(next);
    setServerError("");
    if (Object.keys(next).length) {
      (next.name ? firstRef.current : dialogRef.current?.querySelector<HTMLInputElement>("#fd-email"))?.focus();
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/hire/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, transcript }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.field === "name" || data.field === "email") setErrors({ [data.field]: data.error });
        else setServerError(data.error || "Couldn't send that. Please try again.");
        return;
      }
      onSent(
        { name: form.name.trim(), email: form.email.trim(), company: form.company.trim(), role: form.role.trim() },
        { summary: data.summary || "", topics: data.topics || [] }
      );
    } catch {
      setServerError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const field = (k: Field, label: string, opts: { type?: string; auto?: string; required?: boolean; placeholder?: string } = {}) => (
    <div>
      <label htmlFor={`fd-${k}`} className="text-sm font-medium text-gray-800 dark:text-gray-200">
        {label}
        {!opts.required && <span className="font-normal text-gray-500"> (optional)</span>}
      </label>
      <input
        id={`fd-${k}`}
        ref={k === "name" ? firstRef : undefined}
        type={opts.type ?? "text"}
        autoComplete={opts.auto}
        placeholder={opts.placeholder}
        value={form[k]}
        maxLength={k === "email" ? 200 : 120}
        onChange={(e) => set(k, e.target.value)}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `fd-${k}-err` : undefined}
        className={inputCls}
      />
      {errors[k] && (
        <p id={`fd-${k}-err`} className="mt-1 text-xs text-amber-700 dark:text-amber-300">
          {errors[k]}
        </p>
      )}
    </div>
  );

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-6" onKeyDown={onKeyDown}>
          <motion.div
            key="backdrop"
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !sending && onClose()}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            key="dialog"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="fd-title"
            aria-describedby="fd-desc"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 40 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-black/10 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0b1324] md:max-w-lg md:rounded-3xl"
          >
            <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-black/15 dark:bg-white/20 md:hidden" aria-hidden />
            <div className="flex items-start justify-between gap-4 px-6 pb-2 pt-4 md:pt-6">
              <div>
                <h2 id="fd-title" className="font-poppins text-xl font-semibold text-gray-900 dark:text-white">
                  Send the transcript to {firstName}
                </h2>
                <p id="fd-desc" className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  {transcript.length} {transcript.length === 1 ? "answer" : "answers"} · I read every transcript myself and reply
                  within 24 hours on business days.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={sending}
                aria-label="Close"
                className="-mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-black/5 hover:text-gray-900 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <MdClose size={20} />
              </button>
            </div>

            <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-3">
                <div className="grid gap-4 md:grid-cols-2">
                  {field("name", "Your name", { auto: "name", required: true })}
                  {field("email", "Work email", { type: "email", auto: "email", required: true })}
                  {field("company", "Company", { auto: "organization" })}
                  {field("role", "Hiring for", { placeholder: "e.g. Senior Engineer" })}
                </div>
                <div>
                  <label htmlFor="fd-note" className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    A note for me <span className="font-normal text-gray-500">(optional)</span>
                  </label>
                  <textarea
                    id="fd-note"
                    rows={3}
                    value={form.note}
                    maxLength={1000}
                    onChange={(e) => set("note", e.target.value)}
                    placeholder="Anything you'd like me to know before I reply"
                    className={`${inputCls} resize-y`}
                  />
                </div>

                {/* Honeypot: hidden from people, often filled by bots. */}
                <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website" as keyof typeof form, e.target.value)} />
                  </label>
                </div>

                <details
                  open={preview}
                  onToggle={(e) => setPreview((e.target as HTMLDetailsElement).open)}
                  className="rounded-2xl border border-black/10 dark:border-white/10"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-gray-800 dark:text-gray-200">
                    Preview the transcript
                    <MdKeyboardArrowDown className={`text-xl text-gray-500 transition-transform ${preview ? "rotate-180" : ""}`} />
                  </summary>
                  <ol className="max-h-56 space-y-3 overflow-y-auto border-t border-black/5 px-4 py-3 text-xs dark:border-white/10">
                    {transcript.map((t, i) => (
                      <li key={i}>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          Q{i + 1}. {t.q}
                        </p>
                        <p className="mt-0.5 line-clamp-3 text-gray-600 dark:text-gray-400">{t.a}</p>
                      </li>
                    ))}
                  </ol>
                </details>

                {serverError && (
                  <p role="alert" className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-200">
                    {serverError}
                  </p>
                )}
              </div>

              <div className="border-t border-black/5 px-6 py-4 dark:border-white/10">
                <div className="flex flex-col-reverse gap-2 md:flex-row md:items-center md:justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={sending}
                    className="rounded-full px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10"
                  >
                    Keep interviewing
                  </button>
                  <button
                    type="submit"
                    disabled={sending || transcript.length === 0}
                    className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/30 transition hover:shadow-xl disabled:opacity-60"
                  >
                    {sending ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />
                    ) : (
                      <MdSend />
                    )}
                    {sending ? "Sending…" : "Send transcript"}
                  </button>
                </div>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-gray-500 md:justify-end">
                  <MdLockOutline /> Only used to reply to you. Never shared.
                </p>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
