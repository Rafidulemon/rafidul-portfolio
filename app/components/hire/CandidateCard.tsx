"use client";

import Link from "next/link";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { MdArrowForward, MdDownload, MdPlace, MdSend, MdTranslate, MdWorkOutline } from "react-icons/md";
import SmartImage from "../display/SmartImage";
import type { CandidateProfile } from "./types";

const ICONS: Record<string, React.ReactNode> = {
  linkedin: <FaLinkedin />,
  github: <FaGithub />,
};

/** The interviewer's cheat sheet: who they're talking to, plus the way to wrap up. */
export default function CandidateCard({
  profile,
  canFinish,
  answered,
  onFinish,
}: {
  profile: CandidateProfile;
  canFinish: boolean;
  answered: number;
  onFinish: () => void;
}) {
  type Fact = { icon: React.ReactNode; label: string; value: string };
  const candidates: (Fact | null)[] = [
    profile.current ? { icon: <MdWorkOutline />, label: "Now", value: `${profile.current.role} at ${profile.current.company}` } : null,
    { icon: <MdPlace />, label: "Based in", value: [profile.location, profile.timeZone].filter(Boolean).join(" · ") },
    { icon: <MdTranslate />, label: "Speaks", value: profile.languages.join(", ") },
  ];
  const facts = candidates.filter((f): f is Fact => f !== null && !!f.value);

  return (
    <aside aria-label="About the candidate" className="space-y-4">
      <div className="rounded-3xl border border-black/10 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-white/10 dark:bg-[#0a1020]/70">
        <div className="flex items-center gap-3">
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl ring-2 ring-cyan-500/30">
            <SmartImage src="portfolio/images/about-photo.jpg" alt={`Photo of ${profile.name}`} fill sizes="56px" className="object-cover object-top" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-poppins font-semibold text-gray-900 dark:text-white">{profile.name}</p>
            <p className="truncate text-sm text-cyan-700 dark:text-cyan-300">{profile.role}</p>
          </div>
        </div>

        {profile.availability && (
          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-teal-500/10 px-3 py-2 text-xs leading-relaxed text-teal-900 dark:text-teal-100">
            <span className="relative mt-1 flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-500" />
            </span>
            {profile.availability}
          </p>
        )}

        <dl className="mt-4 space-y-2.5">
          {facts.map((f) => (
            <div key={f.label} className="flex gap-2.5 text-sm">
              <dt className="mt-0.5 shrink-0 text-base text-gray-400">
                {f.icon}
                <span className="sr-only">{f.label}</span>
              </dt>
              <dd className="text-gray-700 dark:text-gray-300">{f.value}</dd>
            </div>
          ))}
        </dl>

        <dl className="mt-4 grid grid-cols-3 gap-2">
          {profile.stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse rounded-xl bg-black/[0.04] px-2 py-2 text-center dark:bg-white/[0.05]">
              <dt className="text-[11px] leading-tight text-gray-500 dark:text-gray-400">{s.label}</dt>
              <dd className="font-poppins text-lg font-bold text-cyan-700 dark:text-cyan-300">{s.value}</dd>
            </div>
          ))}
        </dl>

        {profile.stack.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Core stack">
            {profile.stack.map((t) => (
              <li key={t} className="rounded-full border border-black/10 px-2.5 py-0.5 text-xs text-gray-700 dark:border-white/10 dark:text-gray-300">
                {t}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex items-center gap-2">
          <a
            href={profile.cv}
            download
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-cyan-500/50 px-4 py-2 text-sm font-medium text-cyan-700 transition hover:bg-cyan-500/10 dark:text-cyan-200"
          >
            <MdDownload /> CV
          </a>
          {profile.links.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${l.label} (opens in a new tab)`}
              title={l.label}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-lg text-gray-600 transition hover:border-cyan-500 hover:text-cyan-700 dark:border-white/15 dark:text-gray-300 dark:hover:text-cyan-300"
            >
              {ICONS[l.label.toLowerCase()] ?? l.label[0]}
            </a>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-teal-500/5 p-5">
        <p className="font-poppins font-semibold text-gray-900 dark:text-white">Done asking?</p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Send me the transcript and I&apos;ll reply within 24 hours on business days.
        </p>
        <button
          type="button"
          onClick={onFinish}
          disabled={!canFinish}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-600 to-teal-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition hover:shadow-xl disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-400 disabled:shadow-none dark:disabled:from-white/15 dark:disabled:to-white/15"
        >
          <MdSend /> Send transcript{answered > 0 ? ` (${answered})` : ""}
        </button>
        {answered === 0 && <p className="mt-2 text-center text-xs text-gray-500">Ask at least one question first.</p>}
        <Link
          href="/hire/details"
          className="mt-3 flex items-center justify-center gap-1 text-sm font-medium text-cyan-700 hover:underline dark:text-cyan-300"
        >
          Skip to the role details <MdArrowForward />
        </Link>
      </div>
    </aside>
  );
}
