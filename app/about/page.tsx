import type { Metadata } from "next";
import { pageSeo } from "@/app/lib/seo";
import AboutHero from "../components/about/AboutHero";
import AboutFacts from "../components/about/AboutFacts";
import AboutSkills from "../components/about/AboutSkills";
import AboutTimeline from "../components/about/AboutTimeline";
import AboutAskAI from "../components/about/AboutAskAI";
import ProjectsSection from "../components/projects/ProjectsSection";
import { getContent } from "../lib/content/store";
import { givenName } from "../lib/name";
import { breadcrumbs, jsonLd, profilePage } from "../lib/schema";
import JsonLd from "../components/seo/JsonLd";

export function generateMetadata(): Promise<Metadata> {
  return pageSeo("/about");
}

const AboutPage = async () => {
  const [about, contact, projects, skills, settings] = await Promise.all([
    getContent("about"),
    getContent("contact"),
    getContent("projects"),
    getContent("skills"),
    getContent("settings"),
  ]);

  // Live numbers derived from the content you manage in the admin panel.
  const years = Math.max(0, ...skills.map((s) => s.years_of_experience));
  const companies = new Set(about.experience.map((x) => x.company.trim().toLowerCase())).size;
  const stats = [
    { label: "Years building", value: `${years}+` },
    { label: "Projects shipped", value: settings.projects_shipped },
    { label: "Companies", value: String(companies) },
  ];

  return (
    <div className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(profilePage("/about", `About ${about.name}`)) }}
      />
      <JsonLd data={breadcrumbs([{ name: "About", path: "/about" }])} />
      <AboutHero about={about} contact={contact} stats={stats} />
      <AboutFacts about={about} contact={contact} />
      <AboutSkills about={about} skills={skills} languages={settings.languages} />
      <AboutTimeline about={about} />
      <ProjectsSection projects={projects} compact />
      <AboutAskAI firstName={givenName(about.name)} />
    </div>
  );
};

export default AboutPage;
