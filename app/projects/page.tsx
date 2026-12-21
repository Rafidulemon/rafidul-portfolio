import type { Metadata } from "next";
import { pageSeo } from "@/app/lib/seo";
import ProjectsSection from "../components/projects/ProjectsSection";
import { getContent } from "../lib/content/store";
import JsonLd from "../components/seo/JsonLd";
import { breadcrumbs, portfolioPage } from "../lib/schema";

export function generateMetadata(): Promise<Metadata> {
  return pageSeo("/projects");
}

const ProjectsPage = async () => {
  const projects = await getContent("projects");
  return (
    <>
      <JsonLd data={portfolioPage(projects)} />
      <JsonLd data={breadcrumbs([{ name: "Projects", path: "/projects" }])} />
      <ProjectsSection projects={projects} titleAs="h1" showCta />
    </>
  );
};

export default ProjectsPage;
