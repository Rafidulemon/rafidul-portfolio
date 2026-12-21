"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  MdArrowDownward,
  MdArrowForward,
  MdAutoAwesome,
  MdCheck,
  MdContentCopy,
  MdDone,
  MdDownload,
  MdLightbulbOutline,
  MdRefresh,
  MdSend,
  MdStop,
} from "react-icons/md";
import SmartImage from "../display/SmartImage";
import Markdown from "../chat/Markdown";
import { INTERVIEW_QUESTIONS, MAX_TRANSCRIPT_TURNS } from "@/app/lib/hiring";
import CandidateCard from "./CandidateCard";
import FinishDialog, { type SentContact } from "./FinishDialog";
import type { CandidateProfile } from "./types";

type Turn = { q: string; a: string; error?: boolean };

const STORE = "ai-interview";
const DETAILS_DRAFT = "hire-interview-draft"; // read by /hire/details
const AVATAR = "portfolio/images/hero-image.png";
const MAX_QUESTION = 500;

// Shown in the empty conversation: one or two openers from each group.
const STARTERS = [
  ["Warm-up", "Tell me about yourself."],
  ["Experience", "Walk me through a project you're most proud of."],
  ["Experience", "Have you shipped AI or LLM features in production?"],
  ["Technical", "How would you structure a large Next.js app?"],
  ["Working style", "How do you work with remote teams in other time zones?"],
  ["Working style", "Why should we hire you?"],
] as const;

// Natural follow-ups to the latest answer.
const FOLLOW_UPS = [
  "Can you give a specific example?",
  "What exactly was your role there?",
  "What would you do differently next time?",
  "How would that apply to our team?",
];

function Avatar({ size = 40 }: { size?: number }) {
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      <span className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-cyan-400 to-teal-400" aria-hidden />
      <span className="relative block h-full w-full overflow-hidden rounded-full border-2 border-white bg-slate-900 dark:border-[#0a1020]">
        <SmartImage src={AVATAR} alt="" fill sizes={`${size}px`} className="object-cover" />
      </span>
      <span
        aria-hidden
        className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-cyan-500 to-teal-500 text-[9px] text-white dark:border-[#0a1020]"
      >
        <MdAutoAwesome />
      </span>
    </span>
  );
}

export default function InterviewRoom({ profile, intro }: { profile: CandidateProfile; intro: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  // Saving waits until the stored interview has been restored (effects run twice in dev).
  const [loaded, setLoaded] = useState(false);
  const [from, setFrom] = useState<string | null>(null);
  const [showIdeas, setShowIdeas] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);
  const [sent, setSent] = useState<{ contact: SentContact; summary: string; topics: string[] } | null>(null);
  const [copied, setCopied] = useState<number | null>(null);
  const [showJump, setShowJump] = useState(false);
  const [announce, setAnnounce] = useState("");

  const turnsRef = useRef<Turn[]>([]);
  turnsRef.current = turns;
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const stick = useRef(true);
  const composerRef = useRef<HTMLDivElement>(null);

  const asked = turns.length;
  const answered = turns.filter((t) => t.a && !t.error).length;
  const askedSet = new Set(turns.map((t) => t.q));
  const last = turns[turns.length - 1];

  // Restore an interview in progress, and note where the visitor came from.
  useEffect(() => {
    setFrom(new URLSearchParams(window.location.search).get("from"));
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "null");
      if (Array.isArray(saved?.turns)) setTurns(saved.turns.filter((t: Turn) => t.q && t.a && !t.error));
    } catch {
      // ignore
    }
    setLoaded(true);
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    if (!loaded || streaming) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ turns: turns.filter((t) => !t.error) }));
    } catch {
      // storage blocked
    }
  }, [turns, streaming, loaded]);

  // Follow new text only while the reader is at the bottom; never yank them away mid-read.
  useEffect(() => {
    const el = listRef.current;
    // Before the first question, keep the greeting and starters in view from the top.
    if (!el || turns.length === 0) return;
    if (stick.current) el.scrollTo({ top: el.scrollHeight, behavior: reduce || streaming ? "auto" : "smooth" });
  }, [turns, streaming, reduce]);

  const onScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 96;
    stick.current = near;
    setShowJump(!near);
  };

  const jumpToLatest = () => {
    stick.current = true;
    setShowJump(false);
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  };

  // The suggestions panel closes on Esc or a click anywhere outside the composer.
  useEffect(() => {
    if (!showIdeas) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShowIdeas(false);
    const onDown = (e: PointerEvent) => {
      if (!composerRef.current?.contains(e.target as Node)) setShowIdeas(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [showIdeas]);

  // The question box grows with its content, up to about five lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const focusInput = () => {
    // Don't pop the keyboard open on phones after every answer.
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  };

  const ask = useCallback(
    async (question: string) => {
      const q = question.trim().slice(0, MAX_QUESTION);
      if (!q || abortRef.current) return;
      const current = turnsRef.current;
      setInput("");
      setShowIdeas(false);
      setConfirmRestart(false);
      stick.current = true;
      const history = current
        .filter((t) => !t.error)
        .flatMap((t) => [
          { role: "user" as const, content: t.q },
          { role: "assistant" as const, content: t.a },
        ]);
      const index = current.length;
      setTurns((prev) => [...prev, { q, a: "" }]);
      setStreaming(true);
      setAnnounce("");
      const controller = new AbortController();
      abortRef.current = controller;
      const setAnswer = (a: string, error = false) =>
        setTurns((prev) => prev.map((t, i) => (i === index ? { ...t, a, error } : t)));

      try {
        const res = await fetch("/api/ai/interview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: [...history, { role: "user", content: q }] }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          setAnswer(data.error || "Sorry, I couldn't answer that just now.", true);
          return;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let text = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              const evt = JSON.parse(line);
              if (typeof evt.d === "string") {
                text += evt.d;
                setAnswer(text);
              }
            } catch {
              // ignore a malformed line
            }
          }
        }
        if (!text.trim()) setAnswer("Sorry, I couldn't answer that just now.", true);
        else setAnnounce(`${profile.firstName} answered: ${q}`);
      } catch (e) {
        if ((e as Error).name === "AbortError") {
          setTurns((prev) => prev.map((t, i) => (i === index ? { ...t, a: t.a ? `${t.a} …` : "(stopped)" } : t)));
        } else {
          setAnswer("The connection dropped before I could answer.", true);
        }
      } finally {
        abortRef.current = null;
        setStreaming(false);
        focusInput();
      }
    },
    [profile.firstName]
  );

  const retry = (index: number) => {
    const q = turns[index].q;
    setTurns((prev) => prev.filter((_, i) => i !== index));
    setTimeout(() => ask(q), 0);
  };

  const startOver = () => {
    abortRef.current?.abort();
    setTurns([]);
    setConfirmRestart(false);
    try {
      sessionStorage.removeItem(STORE);
    } catch {
      // ignore
    }
    focusInput();
  };

  const copyAnswer = async (i: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(i);
      setTimeout(() => setCopied((c) => (c === i ? null : c)), 1500);
    } catch {
      // clipboard blocked
    }
  };

  const onSent = (contact: SentContact, recap: { summary: string; topics: string[] }) => {
    setFinishOpen(false);
    setSent({ contact, ...recap });
    try {
      sessionStorage.removeItem(STORE);
      // Pre-fill the role details form with what they've already told me.
      const draft = JSON.parse(sessionStorage.getItem(DETAILS_DRAFT) ?? "{}");
      sessionStorage.setItem(
        DETAILS_DRAFT,
        JSON.stringify({ ...draft, name: contact.name, email: contact.email, company: contact.company, role: contact.role || draft.role || "" })
      );
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const transcript = turns
    .filter((t) => t.a && !t.error)
    .slice(-MAX_TRANSCRIPT_TURNS)
    .map((t) => ({ q: t.q, a: t.a.slice(0, 3000) }));

  const followUps = !streaming && last?.a && !last.error ? FOLLOW_UPS.filter((f) => !askedSet.has(f)).slice(0, 3) : [];
  const ideas = INTERVIEW_QUESTIONS.map((g) => ({ ...g, items: g.items.filter((q) => !askedSet.has(q)) })).filter((g) => g.items.length);

  // ---------- after sending ----------
  if (sent) {
    const first = sent.contact.name.trim().split(/\s+/)[0];
    return (
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        aria-labelledby="sent-heading"
        className="mx-auto mt-8 max-w-2xl rounded-3xl border border-black/10 bg-white/80 p-6 text-center shadow-xl shadow-cyan-950/5 backdrop-blur dark:border-white/10 dark:bg-[#0a1020]/80 md:p-10"
      >
        <motion.span
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 text-4xl text-white shadow-lg shadow-cyan-500/30"
        >
          <MdCheck />
        </motion.span>
        {/* The intro (and its h1) is replaced by this screen, so this is the page heading now. */}
        <h1 id="sent-heading" className="mt-5 text-balance font-poppins text-2xl font-bold text-gray-900 dark:text-white md:text-3xl">
          Thanks{first ? `, ${first}` : ""}! Your transcript is with me.
        </h1>
        <p className="mx-auto mt-2 max-w-md text-pretty text-gray-700 dark:text-gray-300">
          I read every transcript myself and will reply to <span className="font-medium">{sent.contact.email}</span> within 24
          hours on business days.
        </p>

        {sent.summary && (
          <div className="mt-6 rounded-2xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-left">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-300">Interview recap</p>
            <p className="mt-2 text-sm leading-relaxed text-gray-800 dark:text-gray-200">{sent.summary}</p>
            {sent.topics.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {sent.topics.map((t) => (
                  <span key={t} className="rounded-full bg-black/5 px-2.5 py-0.5 text-xs text-gray-700 dark:bg-white/10 dark:text-gray-300">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <ol className="mx-auto mt-6 grid max-w-lg gap-3 text-left sm:grid-cols-1 md:grid-cols-3">
          {["I read your transcript", "I reply within 24 hours", "We book a call if it fits"].map((step, i) => (
            <li key={step} className="flex items-center gap-2.5 rounded-2xl border border-black/5 bg-white/60 px-3 py-2.5 text-sm text-gray-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-300">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/hire/details?from=interview"
            className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 px-6 py-2.5 font-medium text-white shadow-lg shadow-cyan-500/30 transition hover:shadow-xl"
          >
            Add role details
            <MdArrowForward className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href={profile.cv}
            download
            className="flex items-center gap-1.5 rounded-full border border-cyan-500/50 px-5 py-2.5 font-medium text-cyan-700 transition hover:bg-cyan-500/10 dark:text-cyan-200"
          >
            <MdDownload /> Download my CV
          </a>
        </div>
        <Link href="/" className="mt-4 inline-block text-sm text-gray-600 hover:text-cyan-700 dark:text-gray-400 dark:hover:text-cyan-300">
          Back to the portfolio
        </Link>
      </motion.section>
    );
  }

  // ---------- the interview ----------
  // Phones: intro, interview, profile. Desktop: intro and profile on the left, the interview as a
  // full-height sticky panel on the right, so the question box is always in view.
  return (
    <>
      <div className="grid gap-6 min-[1024px]:grid-cols-[320px_minmax(0,1fr)] min-[1024px]:grid-rows-[auto_1fr] min-[1024px]:gap-x-8">
        <div className="min-[1024px]:col-start-1 min-[1024px]:row-start-1 min-[1024px]:pt-2">
          {intro}
          {(from === "chat" || from === "match") && (
            <p className="mx-auto mt-4 flex w-fit items-center gap-1.5 rounded-full bg-black/5 px-3 py-1 text-xs text-gray-600 dark:bg-white/10 dark:text-gray-300 min-[1024px]:mx-0">
              <MdAutoAwesome className="text-cyan-500" />
              {from === "chat" ? "Continuing from the AI chat" : "Continuing from the AI job match"}
            </p>
          )}
        </div>

        <section
          aria-label={`Interview with ${profile.name}`}
          className="relative flex h-[calc(100dvh-7.5rem)] max-h-[880px] min-h-[520px] flex-col overflow-hidden rounded-3xl border border-black/10 bg-white/80 shadow-xl shadow-cyan-950/5 backdrop-blur dark:border-white/10 dark:bg-[#0a1020]/80 min-[1024px]:sticky min-[1024px]:top-24 min-[1024px]:col-start-2 min-[1024px]:row-span-2 min-[1024px]:row-start-1 min-[1024px]:h-[calc(100vh-7.5rem)] min-[1024px]:self-start"
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-black/5 px-4 py-3 dark:border-white/10 md:px-5">
            <Avatar />
            <div className="min-w-0 flex-1">
              <p className="truncate font-poppins font-semibold text-gray-900 dark:text-white">{profile.name}</p>
              <p className="truncate text-xs text-gray-500 dark:text-gray-400" aria-live="off">
                {streaming ? (
                  <span className="text-cyan-700 dark:text-cyan-300">Answering…</span>
                ) : (
                  `AI interview · ${profile.role}`
                )}
              </p>
            </div>

            {confirmRestart ? (
              <div className="flex items-center gap-2 text-sm" role="group" aria-label="Confirm start over">
                <span className="hidden text-gray-700 dark:text-gray-300 min-[480px]:inline">Clear the interview?</span>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirmRestart(false)}
                  className="rounded-full border border-black/10 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-black/5 dark:border-white/15 dark:text-gray-200 dark:hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={startOver}
                  className="rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Clear
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                {asked > 0 && (
                  <>
                    <span className="hidden rounded-full bg-black/5 px-2.5 py-1 text-xs tabular-nums text-gray-600 dark:bg-white/10 dark:text-gray-300 min-[480px]:inline">
                      {asked} {asked === 1 ? "question" : "questions"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmRestart(true)}
                      disabled={streaming}
                      aria-label="Start over"
                      title="Start over"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-black/5 hover:text-gray-800 disabled:opacity-40 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      <MdRefresh size={19} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setFinishOpen(true)}
                  disabled={answered === 0 || streaming}
                  title={answered === 0 ? "Ask at least one question first" : "Send me the transcript"}
                  className="rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-cyan-500/25 transition hover:shadow-lg disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-400 disabled:shadow-none dark:disabled:from-white/15 dark:disabled:to-white/15 md:text-sm"
                >
                  <span className="min-[400px]:hidden">Finish</span>
                  <span className="hidden min-[400px]:inline">End interview</span>
                </button>
              </div>
            )}
          </div>

          {/* Conversation */}
          <div ref={listRef} onScroll={onScroll} className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-5 md:px-6">
            {/* Opening message */}
            <div className="flex items-start gap-2.5">
              <Avatar size={32} />
              <div className="max-w-[88%] rounded-2xl rounded-tl-md border border-black/5 bg-white px-4 py-3 text-sm leading-relaxed text-gray-800 shadow-sm dark:border-white/10 dark:bg-white/[0.06] dark:text-gray-200">
                <p className="font-medium text-gray-900 dark:text-white">Hi, I&apos;m {profile.firstName}. Thanks for taking the time.</p>
                <p className="mt-1">
                  Ask me anything you&apos;d ask in a first-round interview: my experience, projects, how I work, or what I&apos;m
                  looking for. My AI answers from my real work, and I&apos;ll follow up personally once you send me the
                  transcript.
                </p>
              </div>
            </div>

            {/* Starters */}
            {turns.length === 0 && (
              <div className="pl-0 md:pl-[42px]">
                <p className="mb-2 text-xs font-medium uppercase tracking-widest text-gray-500 dark:text-gray-400">Good first questions</p>
                <div className="grid gap-2 sm:grid-cols-1 md:grid-cols-2">
                  {STARTERS.map(([group, q]) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => ask(q)}
                      className="group flex items-start justify-between gap-3 rounded-2xl border border-black/10 bg-white/70 px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-cyan-500/60 hover:shadow-md hover:shadow-cyan-500/10 focus-visible:border-cyan-500 dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <span>
                        <span className="block text-[11px] font-medium uppercase tracking-wider text-cyan-700 dark:text-cyan-300">{group}</span>
                        <span className="mt-0.5 block text-sm text-gray-800 dark:text-gray-200">{q}</span>
                      </span>
                      <MdArrowForward className="mt-4 shrink-0 text-gray-400 transition group-hover:translate-x-0.5 group-hover:text-cyan-600" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Turns */}
            <AnimatePresence initial={false}>
              {turns.map((t, i) => (
                <motion.div key={`${i}-${t.q}`} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-br from-cyan-600 to-teal-500 px-4 py-2.5 text-sm text-white shadow-sm">
                      <span className="sr-only">You asked: </span>
                      {t.q}
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Avatar size={32} />
                    <div className="min-w-0 max-w-[88%]">
                      <div
                        className={`rounded-2xl rounded-tl-md border px-4 py-3 text-sm leading-relaxed shadow-sm ${
                          t.error
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-100"
                            : "border-black/5 bg-white text-gray-800 dark:border-white/10 dark:bg-white/[0.06] dark:text-gray-200"
                        }`}
                      >
                        {t.a ? (
                          <Markdown text={t.a} />
                        ) : (
                          <span className="flex items-center gap-1 py-1" role="status" aria-label={`${profile.firstName} is answering`}>
                            {[0, 1, 2].map((d) => (
                              <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-cyan-500" style={{ animationDelay: `${d * 0.15}s` }} />
                            ))}
                          </span>
                        )}
                      </div>
                      {t.error ? (
                        <button
                          type="button"
                          onClick={() => retry(i)}
                          disabled={streaming}
                          className="mt-1.5 flex items-center gap-1 px-1 text-xs font-semibold text-amber-700 hover:underline disabled:opacity-50 dark:text-amber-300"
                        >
                          <MdRefresh /> Try again
                        </button>
                      ) : (
                        t.a &&
                        !(streaming && i === turns.length - 1) && (
                          <button
                            type="button"
                            onClick={() => copyAnswer(i, t.a)}
                            className="mt-1 flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] text-gray-500 transition hover:bg-black/5 hover:text-gray-800 dark:hover:bg-white/10 dark:hover:text-white"
                          >
                            {copied === i ? <MdDone /> : <MdContentCopy />}
                            {copied === i ? "Copied" : "Copy"}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Follow-ups to the latest answer */}
            {followUps.length > 0 && (
              <div className="flex flex-wrap gap-2 pl-0 md:pl-[42px]" aria-label="Suggested follow-up questions">
                {followUps.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => ask(f)}
                    className="rounded-full border border-cyan-500/40 bg-cyan-500/5 px-3 py-1.5 text-xs text-cyan-800 transition hover:bg-cyan-500/15 dark:text-cyan-200"
                  >
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>

          {showJump && (
            <button
              type="button"
              onClick={jumpToLatest}
              className="absolute bottom-28 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full bg-gray-900 px-3 py-1.5 text-xs font-medium text-white shadow-lg dark:bg-white dark:text-gray-900"
            >
              <MdArrowDownward /> Latest
            </button>
          )}

          {/* Composer */}
          <div ref={composerRef} className="relative border-t border-black/5 p-3 dark:border-white/10 md:p-4">
            <AnimatePresence>
              {showIdeas && (
                <motion.div
                  id="interview-ideas"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  transition={{ duration: 0.15 }}
                  className="absolute inset-x-3 bottom-full z-20 mb-2 max-h-72 overflow-y-auto rounded-2xl border border-black/10 bg-white p-3 shadow-2xl dark:border-white/10 dark:bg-[#0d1628] md:inset-x-4"
                >
                  {ideas.length === 0 ? (
                    <p className="px-1 py-2 text-sm text-gray-500">You&apos;ve asked every suggested question. Ask your own!</p>
                  ) : (
                    ideas.map((g) => (
                      <div key={g.group} className="mb-2 last:mb-0">
                        <p className="px-1 text-[11px] font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400">{g.group}</p>
                        <ul className="mt-1">
                          {g.items.map((q) => (
                            <li key={q}>
                              <button
                                type="button"
                                onClick={() => ask(q)}
                                disabled={streaming}
                                className="w-full rounded-xl px-2 py-1.5 text-left text-sm text-gray-800 transition hover:bg-cyan-500/10 disabled:opacity-50 dark:text-gray-200"
                              >
                                {q}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-end gap-1.5 rounded-2xl border border-black/10 bg-white px-2 py-1.5 transition focus-within:border-cyan-500 focus-within:ring-4 focus-within:ring-cyan-500/15 dark:border-white/15 dark:bg-black/40">
              <button
                type="button"
                onClick={() => setShowIdeas((v) => !v)}
                aria-expanded={showIdeas}
                aria-controls="interview-ideas"
                title="Suggested questions"
                className={`mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${
                  showIdeas ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300" : "text-gray-500 hover:bg-black/5 hover:text-cyan-700 dark:hover:bg-white/10 dark:hover:text-cyan-300"
                }`}
              >
                <MdLightbulbOutline size={20} />
                <span className="sr-only">Suggested questions</span>
              </button>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, MAX_QUESTION))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    ask(input);
                  }
                }}
                rows={1}
                aria-label="Your interview question"
                placeholder={asked === 0 ? "Ask your first question…" : "Ask another question…"}
                className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-1 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-500 dark:text-white md:text-[15px]"
              />
              {streaming ? (
                <button
                  type="button"
                  onClick={() => abortRef.current?.abort()}
                  aria-label="Stop the answer"
                  title="Stop"
                  className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white dark:bg-white dark:text-gray-900"
                >
                  <MdStop size={20} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => ask(input)}
                  disabled={!input.trim()}
                  aria-label="Ask"
                  className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-600 to-teal-500 text-white shadow-md shadow-cyan-500/30 transition enabled:hover:scale-105 disabled:opacity-40"
                >
                  <MdSend size={18} />
                </button>
              )}
            </div>
            <div className="mt-1.5 flex min-h-[16px] items-center justify-between gap-2 px-1 text-[11px] text-gray-500 dark:text-gray-400">
              <span className="hidden truncate md:inline">
                <kbd className="font-sans">Enter</kbd> to send · <kbd className="font-sans">Shift + Enter</kbd> for a new line
              </span>
              {input.length > MAX_QUESTION - 100 && (
                <span className={`ml-auto tabular-nums ${input.length >= MAX_QUESTION ? "text-amber-600" : ""}`}>
                  {input.length}/{MAX_QUESTION}
                </span>
              )}
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {announce}
          </p>
        </section>

        <div className="min-[1024px]:col-start-1 min-[1024px]:row-start-2">
          <CandidateCard profile={profile} canFinish={answered > 0 && !streaming} answered={answered} onFinish={() => setFinishOpen(true)} />
        </div>
      </div>

      <FinishDialog
        open={finishOpen}
        onClose={() => setFinishOpen(false)}
        transcript={transcript}
        firstName={profile.firstName}
        onSent={onSent}
      />
    </>
  );
}
