import Link from "next/link";
import { MdArrowDownward, MdArrowOutward, MdDownload } from "react-icons/md";
import SmartImage from "@/app/components/display/SmartImage";
import TyAnimation from "../animations/TyAnimation";
import HeroAskAI from "../ai/HeroAskAI";
import type { AboutInfo } from "@/types/content";

export type HeroStat = { value: string; label: string };

/**
 * Server-rendered hero: the name (h1), role and bio are plain HTML, so crawlers that don't
 * run JavaScript read them. Only the rotating role line and the AI box hydrate.
 */
export default function Hero({ about, stats, roles }: { about: AboutInfo; stats: HeroStat[]; roles: string[] }) {
  return (
    <section aria-labelledby="hero-heading" className="mx-auto grid w-full max-w-7xl grid-cols-12 md:items-center">
      {/* Small portrait on phones */}
      <div className="col-span-12 flex md:hidden">
        <div className="relative h-[136px] w-[136px] overflow-hidden rounded-full border-2 border-cyan-500/40 animate-[fadeUp_0.5s_ease-out_both]">
          <SmartImage
            src="portfolio/images/hero-image.png"
            alt={`Portrait of ${about.name}`}
            fill
            sizes="136px"
            priority
            className="object-cover"
          />
        </div>
      </div>

      <div className="col-span-12 mt-6 md:col-span-7 md:mt-6 lg:mt-10">
        <p className="font-poppins text-lg font-semibold text-cyan-600 dark:text-cyan-400 md:text-xl">
          Hello, I&apos;m
        </p>
        <h1
          id="hero-heading"
          className="mt-1 text-balance font-poppins text-[clamp(2.25rem,5vw+1rem,5.25rem)] font-extrabold leading-[1.05] tracking-tight text-gray-900 dark:text-white"
        >
          {about.name}
        </h1>
        <p className="mt-3 min-h-[1.5em] font-poppins text-[clamp(1.125rem,1.5vw+0.75rem,1.875rem)] font-medium text-gray-700 dark:text-gray-300">
          <span className="sr-only">
            {about.personal.occupation || "Full-stack engineer"} building AI-powered web and mobile products
          </span>
          <span className="text-cyan-600 dark:text-cyan-400" aria-hidden>
            <TyAnimation roles={roles} />
          </span>
        </p>

        <p className="mt-5 max-w-2xl text-pretty text-left text-base leading-relaxed text-gray-700 dark:text-[#ADB7BE] md:text-lg lg:text-xl">
          {about.summary}
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/contact"
            className="group flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-cyan-500/30 transition hover:shadow-xl md:text-base"
          >
            Contact me
            <MdArrowOutward className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#work"
            className="flex items-center gap-1.5 rounded-full border border-cyan-500/50 px-5 py-2.5 text-sm font-medium text-cyan-700 transition hover:bg-cyan-500/10 dark:text-cyan-200 md:text-base"
          >
            <MdArrowDownward /> See my work
          </a>
          <a
            href="/md_rafidul_islam_resume.pdf"
            download="Md. Rafidul Islam Resume.pdf"
            className="flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:text-cyan-600 dark:text-gray-300 dark:hover:text-cyan-300 md:text-base"
          >
            <MdDownload /> Download CV
          </a>
        </div>

        {stats.length > 0 && (
          <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-black/10 bg-white/60 px-3 py-3 backdrop-blur dark:border-white/10 dark:bg-white/[0.04]"
              >
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-poppins text-xl font-bold text-cyan-600 dark:text-cyan-300 md:text-2xl">
                  {s.value}
                </dd>
                <dd aria-hidden className="text-xs text-gray-600 dark:text-gray-400">
                  {s.label}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <HeroAskAI />
      </div>

      {/* Portrait */}
      <div className="relative hidden items-center justify-center self-stretch md:col-span-5 md:flex animate-[fadeUp_0.6s_ease-out_both]">
        <div aria-hidden className="absolute left-1/2 top-1/2 aspect-square h-[75%] max-h-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-cyan-500/30 to-teal-400/25 blur-2xl" />
        <div aria-hidden className="absolute left-1/2 top-1/2 aspect-square h-[70%] max-h-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-500/30" />
        <SmartImage
          src="portfolio/images/new_dp.png"
          alt={`Portrait of ${about.name}`}
          width={321}
          height={953}
          priority
          className="relative h-auto max-h-[min(640px,80vh)] w-auto max-w-[70%] object-contain drop-shadow-2xl"
        />
      </div>
    </section>
  );
}
