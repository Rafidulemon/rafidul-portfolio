"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import type { AboutInfo, SkillInfo } from "@/types/content";
import SmartImage from "../display/SmartImage";

// Spoken languages (from the profile). Japanese matters for the Japanese client work.
const LANGUAGES = [
  { name: "Bengali", level: "Native" },
  { name: "English", level: "Fluent, daily work language" },
  { name: "Japanese", level: "Intermediate" },
];

export default function AboutSkills({ about, skills }: { about: AboutInfo; skills: SkillInfo[] }) {
  const core = skills
    .filter((s) => s.proficiency === "advanced" || s.group === "ai" || s.group === "mobile")
    .sort((a, b) => b.years_of_experience - a.years_of_experience)
    .slice(0, 12);

  return (
    <section aria-labelledby="skills-about-heading" className="mx-auto mt-20 w-full max-w-6xl">
      <div className="grid gap-10 md:grid-cols-[3fr_2fr] md:items-start">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px 20% 0px" }}
          transition={{ duration: 0.4 }}
        >
          <span className="text-xs font-medium uppercase tracking-widest text-cyan-700 dark:text-cyan-300">
            What I do
          </span>
          <h2
            id="skills-about-heading"
            className="mt-2 font-poppins text-3xl font-bold text-gray-900 dark:text-white md:text-4xl"
          >
            How I{" "}
            <span className="bg-gradient-to-r from-cyan-500 to-teal-400 bg-clip-text text-transparent">
              work
            </span>
          </h2>
          <p className="mt-4 text-pretty leading-relaxed text-gray-700 dark:text-gray-300">{about.skills_summary}</p>

          {core.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-500">Core stack</p>
              <ul className="flex flex-wrap gap-2">
                {core.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center gap-2 rounded-full border border-black/10 bg-white/70 py-1 pl-1 pr-3 text-xs font-medium text-gray-800 backdrop-blur dark:border-white/10 dark:bg-white/[0.05] dark:text-gray-200"
                  >
                    <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-white p-0.5">
                      <SmartImage src={s.icon} alt="" width={20} height={20} className="h-5 w-5 object-contain" />
                    </span>
                    {s.skill_name}
                  </li>
                ))}
              </ul>
              <Link
                href="/#skills-heading"
                className="mt-3 inline-block text-sm text-cyan-700 hover:underline dark:text-cyan-300"
              >
                See the full stack →
              </Link>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px 20% 0px" }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="rounded-3xl border border-black/10 bg-white/70 p-6 backdrop-blur dark:border-white/10 dark:bg-white/[0.04] md:p-8"
        >
          <h3 className="font-poppins text-lg font-semibold text-gray-900 dark:text-white">Languages</h3>
          <ul className="mt-4 space-y-3">
            {LANGUAGES.map((l) => (
              <li key={l.name} className="flex items-baseline justify-between gap-4 border-b border-black/5 pb-3 last:border-0 last:pb-0 dark:border-white/10">
                <span className="font-medium text-gray-900 dark:text-white">{l.name}</span>
                <span className="text-right text-sm text-gray-600 dark:text-gray-400">{l.level}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
