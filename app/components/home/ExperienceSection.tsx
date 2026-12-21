import Link from "next/link";
import { MdArrowOutward } from "react-icons/md";
import type { AboutInfo } from "@/types/content";

const isCurrent = (period: string) => /present|current|now/i.test(period);
const shortPeriod = (period: string) =>
  period
    .replace(/^from\s+/i, "")
    .replace(/\s+to\s+/i, " – ")
    .replace(/(January|February|March|April|May|June|July|August|September|October|November|December)/g, (m) => m.slice(0, 3));

/** Companies and roles on the homepage; the full timeline lives on /about. */
export default function ExperienceSection({ experience }: { experience: AboutInfo["experience"] }) {
  if (experience.length === 0) return null;
  return (
    <section aria-labelledby="experience-heading" className="mx-auto w-full max-w-6xl sm:my-8 md:my-12 lg:my-16">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-cyan-700 dark:text-cyan-300">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
          Experience
        </span>
        <h2
          id="experience-heading"
          className="mt-4 font-poppins text-3xl font-bold text-gray-900 dark:text-white md:text-4xl lg:text-5xl"
        >
          Where I&apos;ve{" "}
          <span className="bg-gradient-to-r from-cyan-500 to-teal-400 bg-clip-text text-transparent">worked</span>
        </h2>
      </div>

      <ol className="mt-10 grid gap-4 md:grid-cols-2">
        {experience.map((x, i) => {
          const current = isCurrent(x.period);
          const lead = x.highlights?.[0] || x.note;
          return (
            <li
              key={`${x.company}-${i}`}
              className="flex flex-col rounded-2xl border border-black/10 bg-white/70 p-5 backdrop-blur transition hover:border-cyan-500/50 dark:border-white/10 dark:bg-white/[0.04]"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="font-poppins text-lg font-semibold text-gray-900 dark:text-white">
                  {x.url ? (
                    <a
                      href={x.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-cyan-600 dark:hover:text-cyan-300"
                    >
                      {x.company}
                      <MdArrowOutward className="text-sm opacity-60" aria-hidden />
                    </a>
                  ) : (
                    x.company
                  )}
                </h3>
                <span
                  className={`text-xs font-medium ${
                    current ? "text-amber-600 dark:text-amber-300" : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  {current ? "Now · " : ""}
                  {shortPeriod(x.period)}
                </span>
              </div>
              <p className="text-sm font-medium text-cyan-700 dark:text-cyan-300">{x.role}</p>
              {lead && <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{lead}</p>}
            </li>
          );
        })}
      </ol>

      <div className="mt-8 flex justify-center">
        <Link
          href="/about#journey-heading"
          className="group flex items-center gap-2 rounded-full border border-cyan-500/40 px-6 py-2 text-sm font-medium text-cyan-700 transition hover:bg-cyan-500/10 dark:text-cyan-300"
        >
          Full experience & education
          <MdArrowOutward className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
