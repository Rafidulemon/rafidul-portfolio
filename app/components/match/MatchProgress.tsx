"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MdCheck } from "react-icons/md";

export const MATCH_STAGES = [
  { label: "Reading the job post", short: "Read" },
  { label: "Pulling out the requirements", short: "Requirements" },
  { label: "Matching against my projects & experience", short: "Match" },
  { label: "Scoring the fit", short: "Score" },
  { label: "Writing the summary", short: "Summary" },
] as const;

/** Which stage a progress value falls in (the first stage ends at 25%). */
export const stageFor = (progress: number) =>
  progress < 25 ? 0 : progress < 45 ? 1 : progress < 65 ? 2 : progress < 82 ? 3 : 4;

export default function MatchProgress({
  progress,
  stage,
  sourceLabel,
}: {
  progress: number;
  stage: number;
  sourceLabel?: string;
}) {
  const reduce = useReducedMotion();
  const pct = Math.round(progress);
  const done = pct >= 100;

  return (
    <motion.section
      aria-label="Analysis progress"
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative mt-8 overflow-hidden rounded-3xl border border-cyan-500/30 bg-white/70 p-6 shadow-xl shadow-cyan-500/10 backdrop-blur dark:bg-[#07131d]/80 md:p-8"
    >
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-cyan-500/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-teal-500/15 blur-3xl" />

      <div className="relative flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-700 dark:text-cyan-300">
            {done ? "Done" : "Analysing"}
            {sourceLabel ? <span className="font-normal normal-case tracking-normal text-gray-500"> · {sourceLabel}</span> : null}
          </p>
          <p aria-live="polite" className="mt-1 truncate font-poppins text-lg font-semibold text-gray-900 dark:text-white md:text-xl">
            {done ? "Your match report is ready" : MATCH_STAGES[stage].label}
            {!done && (
              <span aria-hidden className="ml-1 inline-flex gap-0.5 align-middle">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1 w-1 animate-bounce rounded-full bg-cyan-500"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </span>
            )}
          </p>
        </div>
        <span className="font-poppins text-3xl font-bold tabular-nums text-cyan-600 dark:text-cyan-300 md:text-4xl">
          {pct}
          <span className="text-lg">%</span>
        </span>
      </div>

      {/* Bar */}
      <div
        role="progressbar"
        aria-label="Job match analysis"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="relative mt-5 h-3 overflow-hidden rounded-full bg-black/[0.06] ring-1 ring-inset ring-black/5 dark:bg-white/[0.06] dark:ring-white/10"
      >
        <motion.div
          className="relative h-full rounded-full bg-gradient-to-r from-cyan-500 via-teal-400 to-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.55)]"
          initial={false}
          animate={{ width: `${Math.max(3, pct)}%` }}
          transition={{ type: "spring", stiffness: 60, damping: 20 }}
        >
          <span
            aria-hidden
            className="absolute inset-0 animate-[shimmer_1.6s_linear_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent"
          />
          <span aria-hidden className="absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 translate-x-1/2 rounded-full bg-white/90 blur-[3px]" />
        </motion.div>
      </div>

      {/* Stages */}
      <ol className="relative mt-6 grid gap-3 md:grid-cols-5 md:gap-2">
        {MATCH_STAGES.map((s, i) => {
          const state = done || i < stage ? "done" : i === stage ? "active" : "todo";
          return (
            <li key={s.label} className="flex items-center gap-3 md:flex-col md:items-start md:gap-2">
              <span
                className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                  state === "done"
                    ? "bg-gradient-to-br from-cyan-500 to-teal-500 text-white shadow-md shadow-cyan-500/30"
                    : state === "active"
                    ? "bg-cyan-500/10 text-cyan-700 ring-2 ring-cyan-500 dark:text-cyan-200"
                    : "bg-black/5 text-gray-400 dark:bg-white/5 dark:text-gray-500"
                }`}
              >
                {state === "done" ? <MdCheck className="text-lg" /> : i + 1}
                {state === "active" && (
                  <span aria-hidden className="absolute -inset-1 animate-spin rounded-full border-2 border-transparent border-t-cyan-400 [animation-duration:1.2s]" />
                )}
              </span>
              <span
                className={`text-sm leading-snug ${
                  state === "todo" ? "text-gray-400 dark:text-gray-500" : "text-gray-800 dark:text-gray-200"
                } ${state === "active" ? "font-semibold" : ""}`}
              >
                <span className="md:hidden">{s.label}</span>
                <span className="hidden md:inline">{s.short}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </motion.section>
  );
}
