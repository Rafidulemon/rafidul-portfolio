import type { Metadata } from "next";
import { PROJECTS_SHIPPED, pageMetadata } from "@/app/lib/site";
import AboutHero from "../components/about/AboutHero";
import AboutFacts from "../components/about/AboutFacts";
import AboutSkills from "../components/about/AboutSkills";
import AboutTimeline from "../components/about/AboutTimeline";
import AboutAskAI from "../components/about/AboutAskAI";
import ProjectsSection from "../components/projects/ProjectsSection";
import { getContent } from "../lib/content/store";
import { givenName } from "../lib/name";
import { jsonLd, profilePage } from "../lib/schema";

export const metadata: Metadata = pageMetadata({
  title: "About",
  path: "/about",
  description:
    "About Md. Rafidul Islam (Rafid): full-stack engineer in Dhaka building AI-powered web and mobile products. Experience, education and stack.",
});

const AboutPage = async () => {
  const [about, contact, projects, skills] = await Promise.all([
    getContent("about"),
    getContent("contact"),
    getContent("projects"),
    getContent("skills"),
  ]);

  // Live numbers derived from the content you manage in the admin panel.
  const years = Math.max(0, ...skills.map((s) => s.years_of_experience));
  const companies = new Set(about.experience.map((x) => x.company.trim().toLowerCase())).size;
  const stats = [
    { label: "Years building", value: `${years}+` },
    { label: "Projects shipped", value: PROJECTS_SHIPPED },
    { label: "Companies", value: String(companies) },
  ];

  return (
    <div className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(profilePage("/about", `About ${about.name}`)) }}
      />
      <AboutHero about={about} contact={contact} stats={stats} />
      <AboutFacts about={about} contact={contact} />
      <AboutSkills about={about} skills={skills} />
      <AboutTimeline about={about} />
      <ProjectsSection projects={projects} compact />
      <AboutAskAI firstName={givenName(about.name)} />
    </div>
  );
};

export default AboutPage;
