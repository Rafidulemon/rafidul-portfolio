import type { Metadata } from "next";
import { pageSeo } from "@/app/lib/seo";
import ProjectsSection from "../components/projects/ProjectsSection";
import { getContent } from "../lib/content/store";

export function generateMetadata(): Promise<Metadata> {
  return pageSeo("/projects");
}

const ProjectsPage = async () => {
  const projects = await getContent("projects");
  return <ProjectsSection projects={projects} titleAs="h1" showCta />;
};

export default ProjectsPage;
