import SmartImage from "../display/SmartImage";
import type { SkillInfo } from "@/types/content";

type Group = SkillInfo["group"];

const GROUPS: { id: Group; label: string }[] = [
  { id: "ai", label: "AI" },
  { id: "frontend", label: "Frontend" },
  { id: "mobile", label: "Mobile" },
  { id: "backend", label: "Backend & data" },
  { id: "languages", label: "Languages" },
  { id: "tools", label: "Tools" },
];

const RANK: Record<SkillInfo["proficiency"], number> = { advanced: 3, intermediate: 2, beginner: 1 };

/**
 * The tech stack, grouped. One compact list (no levels, bars or percentages): it says what
 * I use, and the projects above show how.
 */
export default function SkillsSection({ skills }: { skills: SkillInfo[] }) {
  const groups = GROUPS.map((g) => ({
    ...g,
    items: skills
      .filter((s) => s.group === g.id)
      .sort((a, b) => RANK[b.proficiency] - RANK[a.proficiency] || b.years_of_experience - a.years_of_experience),
  })).filter((g) => g.items.length > 0);

  return (
    <section aria-labelledby="skills-heading" className="mx-auto w-full max-w-6xl sm:my-8 md:my-12 lg:my-16">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-cyan-700 dark:text-cyan-300">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
          Stack
        </span>
        <h2
          id="skills-heading"
          className="mt-4 scroll-mt-28 font-poppins text-3xl font-bold text-gray-900 dark:text-white md:text-4xl lg:text-5xl"
        >
          Tools I{" "}
          <span className="bg-gradient-to-r from-cyan-500 to-teal-400 bg-clip-text text-transparent">build with</span>
        </h2>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <div
            key={g.id}
            className="rounded-2xl border border-black/10 bg-white/70 p-5 backdrop-blur dark:border-white/10 dark:bg-white/[0.04]"
          >
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400">
              {g.label}
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {g.items.map((s) => (
                <li
                  key={s.id}
                  title={s.details || undefined}
                  className="flex items-center gap-2 rounded-full border border-black/10 bg-white/80 py-1 pl-1 pr-3 text-sm text-gray-800 dark:border-white/10 dark:bg-white/[0.06] dark:text-gray-200"
                >
                  <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-white p-1">
                    <SmartImage src={s.icon} alt="" width={20} height={20} className="h-5 w-5 object-contain" />
                  </span>
                  {s.skill_name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
