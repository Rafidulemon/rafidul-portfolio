import { getContent } from "@/app/lib/content/store";
import { getPublicBlogs } from "@/app/lib/blog/store";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/app/lib/site";
import { shortRole } from "@/app/lib/name";

export const revalidate = 3600;

const line = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * llms.txt (https://llmstxt.org): a plain Markdown summary of who I am and where things are,
 * for AI assistants and their crawlers. Built from the same content as the site.
 */
export async function GET() {
  const [about, contact, projects, services, skills, posts, settings] = await Promise.all([
    getContent("about"),
    getContent("contact"),
    getContent("projects"),
    getContent("services"),
    getContent("skills"),
    getPublicBlogs(),
    getContent("settings"),
  ]);

  const current = about.experience.find((x) => /present|current|now/i.test(x.period));
  const years = Math.max(0, ...skills.map((s) => s.years_of_experience));
  const socials = contact.socials.filter((s) => /^https:\/\//.test(s.url));
  const period = (p: string) => p.replace(/^from\s+/i, "").replace(/\s+to\s+/i, " – ");

  const out = [
    `# ${SITE_NAME}`,
    "",
    `> ${line(about.summary)}`,
    "",
    "Key facts:",
    `- Role: ${shortRole(contact.title)}${current ? `, currently ${current.role} at ${current.company}` : ""}`,
    `- Experience: ${years}+ years building software; ${settings.projects_shipped} projects shipped`,
    `- Location: ${contact.location.split("(")[0].trim()} (${contact.time_zone.split("(")[0].trim()})`,
    `- Availability: ${line(contact.availability)}`,
    `- Core stack: ${skills
      .filter((s) => s.proficiency === "advanced" || s.group === "ai" || s.group === "mobile")
      .map((s) => s.skill_name)
      .join(", ")}`,
    `- Contact: ${contact.email} or ${absoluteUrl("/contact")}`,
    "",
    "## Main pages",
    `- [About](${absoluteUrl("/about")}): experience, education and how I work`,
    `- [Projects](${absoluteUrl("/projects")}): professional and personal work`,
    `- [Services](${absoluteUrl("/services")}): what I build for clients`,
    `- [Interview me](${absoluteUrl("/hire")}): hiring managers can ask interview questions, answered from my real work`,
    `- [AI job match](${absoluteUrl("/match")}): compare a job description with my experience`,
    `- [Blog](${absoluteUrl("/blogs")}): articles on Next.js, AI and building software`,
    "",
    "## Experience",
    ...about.experience.map(
      (x) => `- ${x.role}, ${x.company} (${period(x.period)})${x.highlights?.[0] ? `: ${line(x.highlights[0])}` : x.note ? `: ${line(x.note)}` : ""}`
    ),
    "",
    "## Projects",
    ...projects.map((p) => {
      const link = p.live_link || p.github_link;
      const title = link ? `[${p.project_title}](${link})` : p.project_title;
      return `- ${title}: ${line(p.project_details)} Stack: ${p.stack.join(", ")}.${p.access_note ? ` (${p.access_note})` : ""}`;
    }),
    "",
    "## Services",
    ...services.map((s) => `- ${s.service_title}: ${line(s.tagline)}`),
    "",
    "## Blog posts",
    ...posts.map((b) => `- [${b.title}](${absoluteUrl(`/blogs/${b.slug}`)}): ${line(b.description_summary)}`),
    "",
    "## Optional",
    ...socials.map((s) => `- [${s.platform}](${s.url})`),
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    `- [RSS feed](${absoluteUrl("/blogs/rss.xml")})`,
    "",
  ].join("\n");

  return new Response(out, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
