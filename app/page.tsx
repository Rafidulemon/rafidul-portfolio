import Hero, { type HeroStat } from "./components/home/Hero";
import ExperienceSection from "./components/home/ExperienceSection";
import ProjectsSection from "./components/projects/ProjectsSection";
import ServicesSection from "./components/services/ServicesSection";
import SkillsSection from "./components/skills/SkillsSection";
import LatestPosts from "./components/home/LatestPosts";
import { getContent } from "./lib/content/store";
import { getPublicBlogs } from "./lib/blog/store";
import { jsonLd, profilePage } from "./lib/schema";
import { PROJECTS_SHIPPED } from "./lib/site";
import type { AboutInfo, SkillInfo } from "@/types/content";

/** Live numbers derived from the content managed in the admin panel. */
function heroStats(about: AboutInfo, skills: SkillInfo[]): HeroStat[] {
  const years = Math.max(0, ...skills.map((s) => s.years_of_experience));
  const companies = new Set(about.experience.map((x) => x.company.trim().toLowerCase())).size;
  return [
    { value: `${years}+`, label: "Years building" },
    { value: PROJECTS_SHIPPED, label: "Projects shipped" },
    { value: String(companies), label: "Companies" },
    { value: "JP · UK", label: "Client markets" },
  ];
}

// Order: who I am → what I've built → where → what I offer → with what → what I write.
export default async function HomePage() {
  const [about, skills, services, projects, blogs] = await Promise.all([
    getContent("about"),
    getContent("skills"),
    getContent("services"),
    getContent("projects"),
    getPublicBlogs(),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(profilePage("/", `${about.name} – Portfolio`)) }}
      />
      <Hero about={about} stats={heroStats(about, skills)} />
      <div id="work" className="scroll-mt-24">
        <ProjectsSection projects={projects} compact />
      </div>
      <ExperienceSection experience={about.experience} />
      <ServicesSection services={services} featuredOnly />
      <SkillsSection skills={skills} />
      <LatestPosts posts={blogs.slice(0, 3)} />
    </>
  );
}
