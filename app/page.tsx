import Hero, { type HeroStat } from "./components/home/Hero";
import ExperienceSection from "./components/home/ExperienceSection";
import ProjectsSection from "./components/projects/ProjectsSection";
import ServicesSection from "./components/services/ServicesSection";
import SkillsSection from "./components/skills/SkillsSection";
import LatestPosts from "./components/home/LatestPosts";
import { getContent } from "./lib/content/store";
import { getPublicBlogs } from "./lib/blog/store";
import { jsonLd, profilePage } from "./lib/schema";
import type { AboutInfo, SiteSettings, SkillInfo } from "@/types/content";

/** Live numbers derived from the content managed in the admin panel. */
function heroStats(about: AboutInfo, skills: SkillInfo[], settings: SiteSettings): HeroStat[] {
  const years = Math.max(0, ...skills.map((s) => s.years_of_experience));
  const companies = new Set(about.experience.map((x) => x.company.trim().toLowerCase())).size;
  return [
    { value: `${years}+`, label: "Years building" },
    { value: settings.projects_shipped, label: "Projects shipped" },
    { value: String(companies), label: "Companies" },
    ...(settings.client_markets ? [{ value: settings.client_markets, label: "Client markets" }] : []),
  ];
}

// Order: who I am → what I've built → where → what I offer → with what → what I write.
export default async function HomePage() {
  const [about, skills, services, projects, blogs, settings] = await Promise.all([
    getContent("about"),
    getContent("skills"),
    getContent("services"),
    getContent("projects"),
    getPublicBlogs(),
    getContent("settings"),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(profilePage("/", `${about.name} – Software Engineer Portfolio`)) }}
      />
      <Hero about={about} stats={heroStats(about, skills, settings)} roles={settings.hero_roles} />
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
