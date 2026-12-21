"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  MdArrowBack,
  MdArrowForward,
  MdAutoAwesome,
  MdCheck,
  MdChecklist,
  MdLockOutline,
  MdPerson,
  MdSchedule,
  MdSend,
  MdWorkOutline,
} from "react-icons/md";
import {
  CONTACT_PREFS,
  ENGAGEMENTS,
  SKILL_SUGGESTIONS,
  START_OPTIONS,
  WORK_MODES,
} from "../../lib/hiring";

type Form = {
  engagement: string;
  role: string;
  company: string;
  link: string;
  workMode: string;
  location: string;
  start: string;
  budget: string;
  skills: string[];
  details: string;
  name: string;
  email: string;
  contactPref: string;
  website: string; // honeypot
};

const EMPTY: Form = {
  engagement: "",
  role: "",
  company: "",
  link: "",
  workMode: "",
  location: "",
  start: "",
  budget: "",
  skills: [],
  details: "",
  name: "",
  email: "",
  contactPref: "email",
  website: "",
};

const STEPS = [
  { title: "The opportunity", icon: <MdWorkOutline /> },
  { title: "Setup & timing", icon: <MdSchedule /> },
  { title: "What you need", icon: <MdChecklist /> },
  { title: "Your details", icon: <MdPerson /> },
];

const DRAFT_KEY = "hire-interview-draft";
type Errors = Partial<Record<keyof Form, string>>;

function validate(step: number, f: Form): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (!f.engagement) e.engagement = "Pick the type of work";
    if (f.role.trim().length < 2) e.role = "Add the role or project name";
    if (f.link.trim() && !/^https?:\/\/\S+$/i.test(f.link.trim())) e.link = "Links must start with https://";
  }
  if (step === 1) {
    if (!f.workMode) e.workMode = "Pick a work setup";
    if (!f.start) e.start = "Pick a start time";
  }
  if (step === 2 && f.details.trim().length < 20) e.details = "Tell me a little more (20+ characters)";
  if (step === 3) {
    if (!f.name.trim()) e.name = "Your name is required";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Enter a valid email address";
  }
  return e;
}

const inputCls =
  "w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-black/30 dark:text-white md:text-base";

function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="flex items-baseline justify-between gap-2 text-sm font-medium text-gray-800 dark:text-gray-200">
        {label}
        {hint && <span className="text-xs font-normal text-gray-500">{hint}</span>}
      </label>
      <div className="mt-2">{children}</div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-amber-700 dark:text-amber-300">
          {error}
        </p>
      )}
    </div>
  );
}

function Choices({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
              on
                ? "border-transparent bg-gradient-to-r from-cyan-600 to-teal-500 text-white shadow-md shadow-cyan-500/25"
                : "border-black/10 text-gray-700 hover:border-cyan-500/60 hover:text-cyan-700 dark:border-white/15 dark:text-gray-300 dark:hover:text-cyan-200"
            }`}
          >
            {on && <MdCheck />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export default function HirePage() {
  const reduce = useReducedMotion();
  const [form, setForm] = useState<Form>(EMPTY);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [customSkill, setCustomSkill] = useState("");
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState(false);
  const [source, setSource] = useState<"chat" | "match" | "interview" | "direct">("direct");
  // State (not a ref): saving waits until the restored value has actually been applied,
  // so the empty initial state never overwrites what was stored (effects run twice in dev).
  const [loaded, setLoaded] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  // Where the visitor came from, and any answers saved before a refresh.
  useEffect(() => {
    const from = new URLSearchParams(window.location.search).get("from");
    if (from === "chat" || from === "match" || from === "interview") setSource(from);
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY);
      if (saved) setForm({ ...EMPTY, ...JSON.parse(saved), website: "" });
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded || done) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...form, website: "" }));
    } catch {
      // storage blocked
    }
  }, [form, done, loaded]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  // Update from the latest state, so quick successive clicks don't overwrite each other.
  const toggleSkill = (skill: string) =>
    setForm((f) => ({
      ...f,
      skills: f.skills.includes(skill) ? f.skills.filter((s) => s !== skill) : [...f.skills, skill].slice(0, 12),
    }));

  const addCustomSkill = () => {
    const s = customSkill.trim().slice(0, 40);
    if (s) {
      setForm((f) =>
        f.skills.some((x) => x.toLowerCase() === s.toLowerCase()) ? f : { ...f, skills: [...f.skills, s].slice(0, 12) }
      );
    }
    setCustomSkill("");
  };

  const goTo = (next: number) => {
    setDir(next > step ? 1 : -1);
    setStep(next);
    setServerError("");
    top.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const next = () => {
    const e = validate(step, form);
    setErrors(e);
    if (Object.keys(e).length === 0) goTo(step + 1);
  };

  const submit = async () => {
    const e = validate(3, form);
    setErrors(e);
    if (Object.keys(e).length) return;
    setSending(true);
    setServerError("");
    try {
      const res = await fetch("/api/hire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const field = data.field as keyof Form | undefined;
        if (field && field in EMPTY) {
          setErrors({ [field]: data.error });
          const owner = (["engagement", "role", "company", "link"] as string[]).includes(field)
            ? 0
            : (["workMode", "location", "start", "budget"] as string[]).includes(field)
            ? 1
            : (["skills", "details"] as string[]).includes(field)
            ? 2
            : 3;
          if (owner !== step) goTo(owner);
        } else {
          setServerError(data.error || "Couldn't send that. Please try again.");
        }
        return;
      }
      setDone(true);
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
    } catch {
      setServerError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const onEnter = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !(e.target instanceof HTMLTextAreaElement)) {
      e.preventDefault();
      if (step < 3) next();
      else submit();
    }
  };

  const firstName = form.name.trim().split(/\s+/)[0];
  const pct = done ? 100 : Math.round((step / STEPS.length) * 100);

  return (
    <div ref={top} className="mx-auto w-full max-w-2xl scroll-mt-28 py-4">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-cyan-700 dark:text-cyan-300">
          <MdWorkOutline /> Role details
        </span>
        <h1 className="mt-4 font-poppins text-[clamp(2rem,4vw+0.75rem,3rem)] font-bold leading-tight text-gray-900 dark:text-white">
          Tell me about{" "}
          <span className="bg-gradient-to-r from-cyan-500 to-teal-400 bg-clip-text text-transparent">the role</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-pretty text-gray-700 dark:text-gray-300">
          Four short steps about the role, timing and what you need. I read every answer myself and reply within 24
          hours on business days.
        </p>
        {source !== "direct" && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-black/5 px-3 py-1 text-xs text-gray-600 dark:bg-white/10 dark:text-gray-300">
            <MdAutoAwesome className="text-cyan-500" />
            {source === "chat"
              ? "Continuing from the AI chat"
              : source === "interview"
              ? "Continuing from your interview"
              : "Continuing from the AI job match"}
          </p>
        )}
      </div>

      <section className="relative mt-8 overflow-hidden rounded-3xl border border-black/10 bg-white/70 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04]">
        {/* Progress */}
        <div className="border-b border-black/5 px-5 pb-4 pt-5 dark:border-white/10 md:px-7">
          <ol className="grid grid-cols-4 gap-2">
            {STEPS.map((s, i) => {
              const state = done || i < step ? "done" : i === step ? "active" : "todo";
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    disabled={done || i > step}
                    onClick={() => goTo(i)}
                    aria-current={state === "active" ? "step" : undefined}
                    className="group flex w-full flex-col gap-2 text-left disabled:cursor-default"
                  >
                    <span className="relative h-1.5 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/10">
                      <motion.span
                        className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-cyan-500 to-teal-400"
                        initial={false}
                        animate={{ width: state === "todo" ? "0%" : "100%" }}
                        transition={{ duration: reduce ? 0 : 0.4 }}
                      />
                    </span>
                    <span
                      className={`flex items-center gap-1.5 text-xs font-medium ${
                        state === "todo" ? "text-gray-400 dark:text-gray-500" : "text-cyan-700 dark:text-cyan-300"
                      }`}
                    >
                      <span className="text-base">{state === "done" ? <MdCheck /> : s.icon}</span>
                      <span className="hidden min-[480px]:inline">{s.title}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="sr-only" aria-live="polite">
            {done ? "Interview sent" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step].title}`}
          </p>
        </div>

        <div className="relative px-5 py-6 md:px-7 md:py-7" onKeyDown={onEnter}>
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            {done ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center py-6 text-center"
              >
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 text-4xl text-white shadow-lg shadow-cyan-500/30"
                >
                  <MdCheck />
                </motion.span>
                <h2 className="mt-5 font-poppins text-2xl font-bold text-gray-900 dark:text-white">
                  Thanks{firstName ? `, ${firstName}` : ""}!
                </h2>
                <p className="mt-2 max-w-md text-pretty text-gray-700 dark:text-gray-300">
                  Your answers are in my inbox. I&apos;ll reply to {form.email || "your email"} within 24 hours on
                  business days.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/projects"
                    className="rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-cyan-500/30"
                  >
                    See my work
                  </Link>
                  <Link
                    href="/match"
                    className="flex items-center gap-1.5 rounded-full border border-cyan-500/50 px-5 py-2.5 text-sm font-medium text-cyan-700 hover:bg-cyan-500/10 dark:text-cyan-200"
                  >
                    <MdAutoAwesome /> Try the AI job match
                  </Link>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={step}
                custom={dir}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -32 }}
                transition={{ duration: 0.22 }}
                className="space-y-6"
              >
                <h2 className="font-poppins text-xl font-semibold text-gray-900 dark:text-white">
                  <span className="text-gray-400">{step + 1}/4 · </span>
                  {STEPS[step].title}
                </h2>

                {step === 0 && (
                  <>
                    <Field label="What kind of work is it?" error={errors.engagement}>
                      <Choices name="Type of work" options={ENGAGEMENTS} value={form.engagement} onChange={(v) => set("engagement", v)} />
                    </Field>
                    <Field label="Role or project" htmlFor="h-role" error={errors.role}>
                      <input
                        id="h-role"
                        className={inputCls}
                        value={form.role}
                        maxLength={120}
                        onChange={(e) => set("role", e.target.value)}
                        placeholder="e.g. Senior Full-Stack Engineer, or an AI chatbot for our store"
                        autoComplete="organization-title"
                      />
                    </Field>
                    <div className="grid gap-6 md:grid-cols-2">
                      <Field label="Company" hint="Optional" htmlFor="h-company">
                        <input
                          id="h-company"
                          className={inputCls}
                          value={form.company}
                          maxLength={120}
                          onChange={(e) => set("company", e.target.value)}
                          placeholder="Company name"
                          autoComplete="organization"
                        />
                      </Field>
                      <Field label="Job post or website" hint="Optional" htmlFor="h-link" error={errors.link}>
                        <input
                          id="h-link"
                          type="url"
                          inputMode="url"
                          className={inputCls}
                          value={form.link}
                          maxLength={300}
                          onChange={(e) => set("link", e.target.value)}
                          placeholder="https://"
                        />
                      </Field>
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <Field label="Work setup" error={errors.workMode}>
                      <Choices name="Work setup" options={WORK_MODES} value={form.workMode} onChange={(v) => set("workMode", v)} />
                    </Field>
                    <Field label="Location or time zone" hint="Optional" htmlFor="h-location">
                      <input
                        id="h-location"
                        className={inputCls}
                        value={form.location}
                        maxLength={120}
                        onChange={(e) => set("location", e.target.value)}
                        placeholder="e.g. London (UTC+0), Tokyo, or fully remote"
                      />
                    </Field>
                    <Field label="When would it start?" error={errors.start}>
                      <Choices name="Start time" options={START_OPTIONS} value={form.start} onChange={(v) => set("start", v)} />
                    </Field>
                    <Field label="Budget or salary range" hint="Optional" htmlFor="h-budget">
                      <input
                        id="h-budget"
                        className={inputCls}
                        value={form.budget}
                        maxLength={120}
                        onChange={(e) => set("budget", e.target.value)}
                        placeholder="e.g. $4–6k / month, or a fixed project budget"
                      />
                    </Field>
                  </>
                )}

                {step === 2 && (
                  <>
                    <Field label="Skills you need" hint="Pick any">
                      <div className="flex flex-wrap gap-2">
                        {[...SKILL_SUGGESTIONS, ...form.skills.filter((s) => !SKILL_SUGGESTIONS.includes(s))].map((s) => {
                          const on = form.skills.includes(s);
                          return (
                            <button
                              key={s}
                              type="button"
                              aria-pressed={on}
                              onClick={() => toggleSkill(s)}
                              className={`rounded-full border px-3 py-1.5 text-sm transition ${
                                on
                                  ? "border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:text-cyan-200"
                                  : "border-black/10 text-gray-700 hover:border-cyan-500/60 dark:border-white/15 dark:text-gray-300"
                              }`}
                            >
                              {on && <MdCheck className="-ml-0.5 mr-1 inline" />}
                              {s}
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-3 flex gap-2">
                        <input
                          aria-label="Add another skill"
                          className={`${inputCls} !py-2`}
                          value={customSkill}
                          maxLength={40}
                          onChange={(e) => setCustomSkill(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              e.stopPropagation();
                              addCustomSkill();
                            }
                          }}
                          placeholder="Another skill…"
                        />
                        <button
                          type="button"
                          onClick={addCustomSkill}
                          disabled={!customSkill.trim()}
                          className="shrink-0 rounded-2xl border border-black/10 px-4 text-sm font-medium text-gray-700 transition hover:border-cyan-500 disabled:opacity-40 dark:border-white/15 dark:text-gray-300"
                        >
                          Add
                        </button>
                      </div>
                    </Field>
                    <Field
                      label="What would I work on?"
                      hint={`${form.details.length}/3000`}
                      htmlFor="h-details"
                      error={errors.details}
                    >
                      <textarea
                        id="h-details"
                        rows={6}
                        className={`${inputCls} resize-y leading-relaxed`}
                        value={form.details}
                        maxLength={3000}
                        onChange={(e) => set("details", e.target.value)}
                        placeholder="The product, the team, the problem to solve, and what success looks like in the first few months."
                      />
                    </Field>
                  </>
                )}

                {step === 3 && (
                  <>
                    <div className="grid gap-6 md:grid-cols-2">
                      <Field label="Your name" htmlFor="h-name" error={errors.name}>
                        <input
                          id="h-name"
                          className={inputCls}
                          value={form.name}
                          maxLength={100}
                          onChange={(e) => set("name", e.target.value)}
                          autoComplete="name"
                        />
                      </Field>
                      <Field label="Work email" htmlFor="h-email" error={errors.email}>
                        <input
                          id="h-email"
                          type="email"
                          inputMode="email"
                          className={inputCls}
                          value={form.email}
                          maxLength={200}
                          onChange={(e) => set("email", e.target.value)}
                          autoComplete="email"
                        />
                      </Field>
                    </div>
                    <Field label="Best way to continue">
                      <Choices name="Contact preference" options={CONTACT_PREFS} value={form.contactPref} onChange={(v) => set("contactPref", v)} />
                    </Field>
                    {/* Honeypot: hidden from people, often filled by bots. */}
                    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                      <label>
                        Website
                        <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website", e.target.value)} />
                      </label>
                    </div>
                    <p className="flex items-center gap-1.5 text-xs text-gray-500">
                      <MdLockOutline /> Only used to reply to you. Never shared.
                    </p>
                  </>
                )}

                {serverError && (
                  <p role="alert" className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
                    {serverError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={() => goTo(step - 1)}
                      className="flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:text-cyan-700 dark:text-gray-300 dark:hover:text-cyan-300"
                    >
                      <MdArrowBack /> Back
                    </button>
                  ) : (
                    <span />
                  )}
                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={next}
                      className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 px-6 py-2.5 font-medium text-white shadow-lg shadow-cyan-500/30 transition hover:shadow-xl"
                    >
                      Next <MdArrowForward className="transition-transform group-hover:translate-x-0.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={submit}
                      disabled={sending}
                      className="flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 px-6 py-2.5 font-medium text-white shadow-lg shadow-cyan-500/30 transition hover:shadow-xl disabled:opacity-60"
                    >
                      {sending ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />
                      ) : (
                        <MdSend />
                      )}
                      {sending ? "Sending…" : "Send to Rafid"}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
        Want to ask me questions first?{" "}
        <Link href="/hire" className="text-cyan-700 underline-offset-2 hover:underline dark:text-cyan-300">
          Interview me
        </Link>
        . Not hiring? Use the{" "}
        <Link href="/contact" className="text-cyan-700 underline-offset-2 hover:underline dark:text-cyan-300">
          contact form
        </Link>{" "}
        or{" "}
        <Link href="/match" className="text-cyan-700 underline-offset-2 hover:underline dark:text-cyan-300">
          check how I fit a job description
        </Link>
        .
      </p>
    </div>
  );
}
