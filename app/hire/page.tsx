import InterviewRoom from "../components/hire/InterviewRoom";
import type { CandidateProfile } from "../components/hire/types";
import { getContent } from "../lib/content/store";
import { shortRole } from "../lib/name";

const STEPS = ["Ask your questions", "Get answers from my real work", "Send me the transcript"];

// The stack an interviewer most often asks about, in this order when present.
const STACK_ORDER = ["Next.js", "React", "TypeScript", "React Native", "Node.js", "OpenAI API", "tRPC", "PostgreSQL"];

export default async function HirePage() {
  const [about, contact, skills, settings] = await Promise.all([
    getContent("about"),
    getContent("contact"),
    getContent("skills"),
    getContent("settings"),
  ]);

  const current = about.experience.find((x) => /present|current|now/i.test(x.period));
  const years = Math.max(0, ...skills.map((s) => s.years_of_experience));
  const companies = new Set(about.experience.map((x) => x.company.trim().toLowerCase())).size;
  const stack = STACK_ORDER.filter((n) => skills.some((s) => s.skill_name === n)).slice(0, 6);
  const social = (name: string) => contact.socials.find((s) => s.platform.toLowerCase() === name);

  const profile: CandidateProfile = {
    name: about.name,
    firstName: "Rafid", // the name used across the site
    role: shortRole(contact.title) || about.personal.occupation,
    availability: contact.availability,
    location: (about.personal.address || contact.location).split("(")[0].trim(),
    timeZone: contact.time_zone.split("(")[0].trim(),
    current: current ? { role: current.role, company: current.company } : null,
    stats: [
      { label: "Years building", value: `${years}+` },
      { label: "Projects shipped", value: settings.projects_shipped },
      { label: "Companies", value: String(companies) },
    ],
    languages: settings.languages.map((l) => l.name),
    stack: stack.length ? stack : skills.slice(0, 6).map((s) => s.skill_name),
    cv: "/md_rafidul_islam_resume.pdf",
    links: [social("linkedin"), social("github")]
      .filter((s): s is NonNullable<typeof s> => !!s)
      .map((s) => ({ label: s.platform, url: s.url })),
  };

  const intro = (
    <header className="text-center min-[1024px]:text-left">
      <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-cyan-700 dark:text-cyan-300">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
        Hiring? Start here
      </span>
      <h1 className="mt-3 text-balance font-poppins text-[clamp(1.875rem,2.5vw+1rem,2.5rem)] font-bold leading-tight text-gray-900 dark:text-white">
        Interview me,{" "}
        <span className="bg-gradient-to-r from-cyan-500 to-teal-400 bg-clip-text text-transparent">any time</span>
      </h1>
      <p className="mx-auto mt-2 max-w-2xl text-pretty text-sm text-gray-700 dark:text-gray-300 md:text-base min-[1024px]:mx-0">
        Ask what you&apos;d ask in a first-round interview. My AI answers from my real projects and experience, and I
        follow up personally once you send me the transcript.
      </p>
      {/* The greeting in the interview explains the steps too, so small phones skip this list. */}
      <ol className="mt-4 hidden flex-wrap items-center justify-center gap-2 text-xs text-gray-600 dark:text-gray-400 min-[480px]:flex md:text-sm min-[1024px]:flex-col min-[1024px]:items-start">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 text-xs font-semibold text-cyan-700 dark:text-cyan-300">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
    </header>
  );

  return (
    <div className="mx-auto w-full max-w-6xl">
      <InterviewRoom
        profile={profile}
        intro={intro}
        starters={settings.interview_starters}
        followUpOptions={settings.interview_follow_ups}
      />
    </div>
  );
}
