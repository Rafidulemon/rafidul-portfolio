"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  MdAutoAwesome,
  MdClose,
  MdInsertDriveFile,
  MdLink,
  MdLockOutline,
  MdNotes,
  MdUploadFile,
} from "react-icons/md";
import MatchProgress, { stageFor } from "../components/match/MatchProgress";
import MatchResults, { type MatchResult, type MatchSource } from "../components/match/MatchResults";

type Mode = "text" | "url" | "file";
type Phase = "input" | "working" | "done";

const MAX_TEXT = 8000;
const MAX_FILE = 4 * 1024 * 1024;
const ACCEPT = ".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";

const SAMPLE_JD = `Senior Full-Stack Engineer (Next.js + AI) — Remote

About the role
We're a product studio building AI-powered SaaS tools for HR and recruiting teams. You'll own features end to end, from database schema to polished UI, and help us ship our first LLM-powered assistant.

What you'll do
• Build and maintain web apps with Next.js (App Router), React and TypeScript
• Design type-safe APIs with tRPC or REST, and data models in PostgreSQL with Prisma
• Build retrieval-augmented generation (RAG) features using OpenAI and a vector database
• Work with designers in Figma and ship accessible, responsive interfaces with Tailwind CSS
• Contribute to our React Native mobile app

Requirements
• 4+ years of professional software engineering experience
• Strong TypeScript, React and Node.js
• Experience integrating LLM APIs in production
• Comfortable working remotely with teams in Europe and Asia

Nice to have
• AWS and Docker in production
• Experience with Stripe billing
• GraphQL
• Japanese language skills`;

const TABS: { id: Mode; label: string; icon: React.ReactNode }[] = [
  { id: "text", label: "Paste text", icon: <MdNotes /> },
  { id: "url", label: "Job link", icon: <MdLink /> },
  { id: "file", label: "Upload file", icon: <MdUploadFile /> },
];

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

async function readJson<T>(res: Response): Promise<T & { error?: string }> {
  try {
    return await res.json();
  } catch {
    return { error: "The server sent an unexpected response." } as T & { error?: string };
  }
}

export default function MatchPage() {
  const [mode, setMode] = useState<Mode>("text");
  const [jd, setJd] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);

  const [phase, setPhase] = useState<Phase>("input");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState<MatchResult | null>(null);
  const [source, setSource] = useState<MatchSource | null>(null);
  const [jobText, setJobText] = useState("");

  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const stopTimer = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => stopTimer, []);

  /** Eases the bar toward `ceiling` while a request is in flight; the real end moves it on. */
  const creep = useCallback((ceiling: number, rate: number) => {
    stopTimer();
    timer.current = setInterval(() => {
      setProgress((p) => p + (ceiling - p) * rate);
    }, 200);
  }, []);

  const canSubmit =
    phase !== "working" &&
    (mode === "text" ? jd.trim().length >= 40 : mode === "url" ? /^https?:\/\/\S+\.\S+/i.test(url.trim()) : !!file);

  const pickFile = (f: File | undefined | null) => {
    setError("");
    if (!f) return;
    if (f.size > MAX_FILE) {
      setError("That file is over 4 MB. Try a smaller file or paste the text.");
      return;
    }
    if (!/\.(pdf|docx|txt|md)$/i.test(f.name)) {
      setError("Upload a PDF, Word (.docx) or text file.");
      return;
    }
    setFile(f);
  };

  const reset = () => {
    stopTimer();
    setPhase("input");
    setResult(null);
    setProgress(0);
    setError("");
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const analyse = async () => {
    if (!canSubmit) return;
    setError("");
    setResult(null);
    setSource(null);
    setPhase("working");
    setProgress(2);

    try {
      // 1) Get the job description as text.
      let text = jd.trim();
      let src: MatchSource = { kind: "text", label: "pasted text", chars: text.length };
      if (mode !== "text") {
        creep(22, 0.06);
        const res =
          mode === "url"
            ? await fetch("/api/ai/match/extract", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: url.trim() }),
              })
            : await fetch("/api/ai/match/extract", {
                method: "POST",
                body: (() => {
                  const form = new FormData();
                  form.append("file", file as File);
                  return form;
                })(),
              });
        const data = await readJson<{ text: string; truncated?: boolean; source: { kind: "url" | "file"; label: string } }>(res);
        if (!res.ok || !data.text) throw new Error(data.error || "Couldn't read that job post.");
        text = data.text;
        src = { kind: data.source.kind, label: data.source.label, chars: text.length, truncated: data.truncated };
        // Keep what was read, so it can be checked or edited in the text tab.
        setJd(text);
      } else {
        await new Promise((r) => setTimeout(r, 350));
      }
      setSource(src);
      setJobText(text);
      stopTimer();
      setProgress(25);

      // 2) Analyse it.
      creep(95, 0.035);
      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription: text }),
      });
      const data = await readJson<MatchResult>(res);
      if (!res.ok) throw new Error(data.error || "Something went wrong.");

      stopTimer();
      setProgress(100);
      await new Promise((r) => setTimeout(r, 650));
      setResult(data);
      setPhase("done");
    } catch (e) {
      stopTimer();
      setPhase("input");
      setProgress(0);
      setError((e as Error).message);
    }
  };

  return (
    <div ref={top} className="mx-auto w-full max-w-4xl scroll-mt-28 py-4">
      {/* Heading */}
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-cyan-700 dark:text-cyan-300">
          <MdAutoAwesome /> AI job match
        </span>
        <h1 className="mt-4 font-poppins text-[clamp(2rem,4vw+0.75rem,3rem)] font-bold leading-tight text-gray-900 dark:text-white">
          How well do I fit{" "}
          <span className="bg-gradient-to-r from-cyan-500 to-teal-400 bg-clip-text text-transparent">your role?</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-pretty text-gray-700 dark:text-gray-300">
          Paste a job description, drop in a link or upload the file. The AI compares it with my real experience and
          projects, then shows where I fit and where I don&apos;t.
        </p>
      </div>

      {/* Input */}
      {phase === "input" && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 rounded-3xl border border-black/10 bg-white/70 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.04] md:p-6"
          aria-label="Job description"
        >
          <div role="tablist" aria-label="How to add the job description" className="grid grid-cols-3 gap-1 rounded-2xl bg-black/5 p-1 dark:bg-white/[0.06]">
            {TABS.map((t) => {
              const selected = mode === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`tab-${t.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${t.id}`}
                  onClick={() => {
                    setMode(t.id);
                    setError("");
                  }}
                  className="relative flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-sm font-medium text-gray-700 transition-colors dark:text-gray-300"
                >
                  {selected && (
                    <motion.span
                      layoutId="match-tab"
                      className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-white/10"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className={`relative flex items-center gap-1.5 ${selected ? "text-cyan-700 dark:text-cyan-200" : ""}`}>
                    <span className="text-lg">{t.icon}</span>
                    <span className="hidden min-[400px]:inline">{t.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4">
            {mode === "text" && (
              <div role="tabpanel" id="panel-text" aria-labelledby="tab-text">
                <textarea
                  value={jd}
                  onChange={(e) => setJd(e.target.value.slice(0, MAX_TEXT))}
                  rows={11}
                  placeholder="Paste the job description here…"
                  aria-label="Job description"
                  className="w-full resize-y rounded-2xl border border-black/10 bg-white/80 p-4 text-sm leading-relaxed text-gray-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-white/10 dark:bg-black/30 dark:text-white md:text-base"
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                  <button
                    type="button"
                    onClick={() => setJd(SAMPLE_JD)}
                    className="flex items-center gap-1 rounded-full border border-cyan-500/40 px-3 py-1 font-medium text-cyan-700 transition hover:bg-cyan-500/10 dark:text-cyan-300"
                  >
                    <MdAutoAwesome /> Try a sample job description
                  </button>
                  <span>
                    {jd.length.toLocaleString()}/{MAX_TEXT.toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            {mode === "url" && (
              <div role="tabpanel" id="panel-url" aria-labelledby="tab-url">
                <label htmlFor="jd-url" className="text-sm font-medium text-gray-800 dark:text-gray-200">
                  Link to the job post
                </label>
                <div className="mt-2 flex items-center gap-2 rounded-2xl border border-black/10 bg-white/80 px-3 transition focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/20 dark:border-white/10 dark:bg-black/30">
                  <MdLink className="shrink-0 text-xl text-gray-400" />
                  <input
                    id="jd-url"
                    type="url"
                    inputMode="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && analyse()}
                    placeholder="https://company.com/careers/senior-engineer"
                    className="w-full bg-transparent py-3 text-sm text-gray-900 outline-none dark:text-white md:text-base"
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-gray-500">
                  Works with most careers pages and job boards (Greenhouse, Lever, Workable and similar). Pages that need a
                  login, like LinkedIn, can&apos;t be read: paste the text instead.
                </p>
              </div>
            )}

            {mode === "file" && (
              <div role="tabpanel" id="panel-file" aria-labelledby="tab-file">
                {file ? (
                  <div className="flex items-center gap-3 rounded-2xl border border-cyan-500/40 bg-cyan-500/5 p-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 text-2xl text-white">
                      <MdInsertDriveFile />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-gray-900 dark:text-white">{file.name}</p>
                      <p className="text-xs text-gray-500">{formatSize(file.size)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFile(null)}
                      aria-label="Remove file"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-black/5 hover:text-gray-800 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <MdClose />
                    </button>
                  </div>
                ) : (
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragging(false);
                      pickFile(e.dataTransfer.files?.[0]);
                    }}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-10 text-center transition ${
                      dragging
                        ? "border-cyan-500 bg-cyan-500/10"
                        : "border-black/15 hover:border-cyan-500/60 hover:bg-cyan-500/5 dark:border-white/15"
                    }`}
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-3xl text-cyan-600 dark:text-cyan-300">
                      <MdUploadFile />
                    </span>
                    <span className="mt-3 font-medium text-gray-900 dark:text-white">Drop the job description here</span>
                    <span className="mt-1 text-sm text-gray-500">or click to choose · PDF, Word (.docx) or text · up to 4 MB</span>
                    <input
                      type="file"
                      accept={ACCEPT}
                      className="sr-only"
                      onChange={(e) => {
                        pickFile(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
            )}
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-xs text-gray-500">
              <MdLockOutline /> Nothing you add here is stored.
            </span>
            <button
              type="button"
              onClick={analyse}
              disabled={!canSubmit}
              className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 px-6 py-2.5 font-medium text-white shadow-lg shadow-cyan-500/30 transition hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              <MdAutoAwesome className="transition-transform group-hover:rotate-12" />
              Analyse match
            </button>
          </div>
        </motion.section>
      )}

      {phase !== "input" && !result && (
        <MatchProgress
          progress={progress}
          stage={stageFor(progress)}
          sourceLabel={source && source.kind !== "text" ? source.label : mode === "url" ? "reading link" : mode === "file" ? file?.name : undefined}
        />
      )}

      {result && <MatchResults result={result} source={source} jobText={jobText} onReset={reset} />}
    </div>
  );
}
