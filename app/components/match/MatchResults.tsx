"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { animate, motion, useReducedMotion } from "framer-motion";
import {
  MdArrowOutward,
  MdAutoAwesome,
  MdCheckCircle,
  MdContentCopy,
  MdDone,
  MdOutlineDescription,
  MdRefresh,
  MdRemoveCircleOutline,
  MdWarningAmber,
} from "react-icons/md";
import SmartImage from "../display/SmartImage";
import { openChat } from "../display/ChatIcon";

export type MatchProject = {
  id: number;
  title: string;
  details: string;
  image: string;
  type: string;
  href: string;
  stack: string[];
};

export type MatchResult = {
  roleTitle: string;
  company: string;
  score: number;
  summary: string;
  matchedSkills: string[];
  missingSkills: string[];
  matches: { requirement: string; evidence: string; projectIds: number[] }[];
  gaps: string[];
  pitch: string;
  projects: MatchProject[];
};

export type MatchSource = { kind: "text" | "url" | "file"; label: string; chars: number; truncated?: boolean };

const verdict = (score: number) =>
  score >= 85
    ? { label: "Strong match", tone: "text-teal-700 bg-teal-500/15 dark:text-teal-300" }
    : score >= 70
    ? { label: "Good match", tone: "text-cyan-700 bg-cyan-500/15 dark:text-cyan-300" }
    : score >= 50
    ? { label: "Partial match", tone: "text-amber-700 bg-amber-500/15 dark:text-amber-300" }
    : { label: "Stretch role", tone: "text-gray-700 bg-black/5 dark:text-gray-300 dark:bg-white/10" };

const card =
  "rounded-3xl border border-black/10 bg-white/70 p-6 backdrop-blur dark:border-white/10 dark:bg-white/[0.04] md:p-7";

const reveal = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay: 0.08 * i },
});

function ScoreGauge({ score }: { score: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? score : 0);
  const r = 64;
  const c = 2 * Math.PI * r;

  useEffect(() => {
    if (reduce) return setShown(score);
    const controls = animate(0, score, { duration: 1.4, ease: "easeOut", onUpdate: (v) => setShown(Math.round(v)) });
    return () => controls.stop();
  }, [score, reduce]);

  return (
    <div className="relative h-44 w-44 shrink-0" role="img" aria-label={`Match score ${score} out of 100`}>
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="match-gauge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>
        </defs>
        <circle cx="80" cy="80" r={r} fill="none" strokeWidth="12" className="stroke-black/[0.07] dark:stroke-white/10" />
        <motion.circle
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke="url(#match-gauge)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - score / 100) }}
          transition={{ duration: reduce ? 0 : 1.4, ease: "easeOut" }}
          style={{ filter: "drop-shadow(0 0 6px rgba(34,211,238,0.45))" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-poppins text-5xl font-bold tabular-nums text-gray-900 dark:text-white">{shown}</span>
        <span className="text-xs text-gray-500 dark:text-gray-400">out of 100</span>
      </div>
    </div>
  );
}

export default function MatchResults({
  result,
  source,
  jobText,
  onReset,
}: {
  result: MatchResult;
  source: MatchSource | null;
  jobText: string;
  onReset: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const v = verdict(result.score);
  const matched = result.matchedSkills.length;
  const missing = result.missingSkills.length;
  const total = matched + missing;
  const coverage = total ? Math.round((100 * matched) / total) : 0;
  const byId = new Map(result.projects.map((p) => [p.id, p]));

  const copyPitch = async () => {
    try {
      await navigator.clipboard.writeText(result.pitch);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div className="mt-8 space-y-6">
      {/* Score + summary */}
      <motion.section {...reveal(0)} className={`${card} relative overflow-hidden`} aria-labelledby="match-role">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="relative flex flex-col items-center gap-6 md:flex-row md:items-center md:gap-8">
          <ScoreGauge score={result.score} />
          <div className="min-w-0 flex-1 text-left">
            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${v.tone}`}>{v.label}</span>
            <h2 id="match-role" className="mt-3 font-poppins text-2xl font-bold text-gray-900 dark:text-white md:text-3xl">
              {result.roleTitle || "Match summary"}
              {result.company && <span className="font-medium text-gray-500 dark:text-gray-400"> · {result.company}</span>}
            </h2>
            <p className="mt-2 text-pretty leading-relaxed text-gray-700 dark:text-gray-300">{result.summary}</p>
            <dl className="mt-5 grid grid-cols-3 gap-3">
              {[
                { k: "Skills matched", v: total ? `${matched}/${total}` : "–" },
                { k: "Related projects", v: String(result.projects.length) },
                { k: "Gaps", v: String(result.gaps.length) },
              ].map((s) => (
                <div key={s.k} className="rounded-2xl border border-black/10 bg-white/60 px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <dt className="text-[11px] text-gray-500 dark:text-gray-400">{s.k}</dt>
                  <dd className="font-poppins text-xl font-bold text-cyan-700 dark:text-cyan-300">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </motion.section>

      {/* Skills */}
      {total > 0 && (
        <motion.section {...reveal(1)} className={card} aria-labelledby="match-skills">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 id="match-skills" className="font-poppins text-lg font-semibold text-gray-900 dark:text-white">
              Skills coverage
            </h3>
            <span className="text-sm text-gray-600 dark:text-gray-400">{coverage}% of what the role asks for</span>
          </div>
          <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.06]" aria-hidden>
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-500 to-teal-400"
              initial={{ width: 0 }}
              animate={{ width: `${coverage}%` }}
              transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
            />
            <motion.div
              className="h-full bg-amber-400/70"
              initial={{ width: 0 }}
              animate={{ width: `${100 - coverage}%` }}
              transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
            />
          </div>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-teal-700 dark:text-teal-300">
                <MdCheckCircle /> Matched ({matched})
              </p>
              <ul className="flex flex-wrap gap-2">
                {result.matchedSkills.map((s, i) => (
                  <motion.li
                    key={s}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.04 }}
                    className="rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-sm text-teal-800 dark:text-teal-200"
                  >
                    {s}
                  </motion.li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-amber-700 dark:text-amber-300">
                <MdRemoveCircleOutline /> Not shown in my work ({missing})
              </p>
              {missing ? (
                <ul className="flex flex-wrap gap-2">
                  {result.missingSkills.map((s, i) => (
                    <motion.li
                      key={s}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 + i * 0.04 }}
                      className="rounded-full border border-dashed border-amber-500/50 bg-amber-500/10 px-3 py-1 text-sm text-amber-800 dark:text-amber-200"
                    >
                      {s}
                    </motion.li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-600 dark:text-gray-400">Nothing obvious: every listed skill shows up in my work.</p>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* Evidence */}
      {result.matches.length > 0 && (
        <motion.section {...reveal(2)} className={card} aria-labelledby="match-fit">
          <h3 id="match-fit" className="font-poppins text-lg font-semibold text-gray-900 dark:text-white">
            Where I fit
          </h3>
          <ol className="mt-4 space-y-3">
            {result.matches.map((m, i) => (
              <li key={i} className="flex gap-4 rounded-2xl border border-black/5 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white">{m.requirement}</p>
                  <p className="mt-1 text-sm leading-relaxed text-gray-700 dark:text-gray-300">{m.evidence}</p>
                  {m.projectIds.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.projectIds.map((id) => {
                        const p = byId.get(id);
                        if (!p) return null;
                        return (
                          <a
                            key={id}
                            href={p.href}
                            target={p.href.startsWith("http") ? "_blank" : undefined}
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-cyan-500/40 px-2.5 py-0.5 text-xs text-cyan-700 hover:bg-cyan-500/10 dark:text-cyan-300"
                          >
                            {p.title} <MdArrowOutward />
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </motion.section>
      )}

      {/* Projects */}
      {result.projects.length > 0 && (
        <motion.section {...reveal(3)} aria-labelledby="match-projects">
          <h3 id="match-projects" className="px-1 font-poppins text-lg font-semibold text-gray-900 dark:text-white">
            Related projects
          </h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {result.projects.map((p) => (
              <a
                key={p.id}
                href={p.href}
                target={p.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white/70 transition hover:-translate-y-1 hover:border-cyan-500/50 hover:shadow-xl hover:shadow-cyan-500/10 dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-black/5 dark:bg-white/5">
                  {p.image && (
                    <SmartImage
                      src={p.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 300px, (min-width: 768px) 45vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="flex items-center justify-between gap-2 font-poppins font-semibold text-gray-900 dark:text-white">
                    {p.title}
                    <MdArrowOutward className="shrink-0 text-cyan-600 opacity-60 transition group-hover:opacity-100 dark:text-cyan-300" />
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{p.details}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.stack.map((t) => (
                      <span key={t} className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] text-gray-700 dark:bg-white/10 dark:text-gray-300">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </motion.section>
      )}

      {/* Gaps */}
      {result.gaps.length > 0 && (
        <motion.section {...reveal(4)} className={`${card} border-amber-500/30`} aria-labelledby="match-gaps">
          <h3 id="match-gaps" className="flex items-center gap-2 font-poppins text-lg font-semibold text-gray-900 dark:text-white">
            <MdWarningAmber className="text-amber-500" /> Honest gaps
          </h3>
          <ul className="mt-3 space-y-2">
            {result.gaps.map((g, i) => (
              <li key={i} className="flex gap-2 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                {g}
              </li>
            ))}
          </ul>
        </motion.section>
      )}

      {/* Pitch + next steps */}
      <motion.section
        {...reveal(5)}
        className="relative overflow-hidden rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/15 via-teal-500/10 to-transparent p-6 md:p-7"
        aria-labelledby="match-pitch"
      >
        <div className="flex items-center justify-between gap-3">
          <h3 id="match-pitch" className="font-poppins text-lg font-semibold text-gray-900 dark:text-white">
            Suggested intro
          </h3>
          <button
            type="button"
            onClick={copyPitch}
            className="flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-1 text-xs font-medium text-gray-700 transition hover:border-cyan-500 hover:text-cyan-700 dark:border-white/15 dark:text-gray-300 dark:hover:text-cyan-300"
          >
            {copied ? <MdDone /> : <MdContentCopy />} {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <p className="mt-3 text-pretty leading-relaxed text-gray-800 dark:text-gray-200">{result.pitch}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/hire?from=match"
            className="group flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-cyan-500/30 transition hover:shadow-xl"
          >
            Interview me for this role
            <MdArrowOutward className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <button
            type="button"
            onClick={() =>
              openChat(
                `I'm hiring for "${result.roleTitle || "a role"}"${result.company ? ` at ${result.company}` : ""}. What's your most relevant experience for it?`
              )
            }
            className="flex items-center gap-1.5 rounded-full border border-cyan-500/50 px-5 py-2.5 text-sm font-medium text-cyan-700 transition hover:bg-cyan-500/10 dark:text-cyan-200"
          >
            <MdAutoAwesome /> Ask my AI a follow-up
          </button>
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:text-cyan-600 dark:text-gray-300 dark:hover:text-cyan-300"
          >
            <MdRefresh /> Try another role
          </button>
        </div>
      </motion.section>

      {/* What was read */}
      {jobText && (
        <details className="group rounded-2xl border border-black/10 bg-white/50 px-5 py-3 text-sm dark:border-white/10 dark:bg-white/[0.03]">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-gray-700 dark:text-gray-300">
            <MdOutlineDescription className="text-cyan-600 dark:text-cyan-300" />
            {source && source.kind !== "text" ? `Read from ${source.label}` : "The job description I analysed"} ·{" "}
            {jobText.length.toLocaleString()} characters
            {source?.truncated ? " (trimmed)" : ""}
            <span className="ml-auto text-xs text-gray-500 group-open:hidden">Show</span>
          </summary>
          <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-gray-600 dark:text-gray-400">
            {jobText}
          </pre>
        </details>
      )}

      <p className="text-center text-[11px] text-gray-500">
        Generated by AI from my portfolio data. It can make mistakes, so please confirm details with me directly.
      </p>
    </div>
  );
}
