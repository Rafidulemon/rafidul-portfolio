/**
 * The public pages whose search title and description can be edited in admin → SEO.
 * Shared by the admin form (client), the content schema and the metadata builder (server),
 * so it must not import anything server-only.
 */
export const SEO_PATHS = [
  "/about",
  "/projects",
  "/services",
  "/blogs",
  "/contact",
  "/hire",
  "/hire/details",
  "/match",
] as const;

export type SeoPath = (typeof SEO_PATHS)[number];

export const SEO_PAGES: { path: SeoPath; label: string; title: string; description: string }[] = [
  {
    path: "/about",
    label: "About",
    // Contains the name, so the " | name" suffix is not added again.
    title: "About Md. Rafidul Islam – Software Engineer in Dhaka",
    description:
      "About Md. Rafidul Islam (Rafid): full-stack engineer in Dhaka building AI-powered web and mobile products. Experience, education and stack.",
  },
  {
    path: "/projects",
    label: "Projects",
    title: "Software Engineering Projects",
    description:
      "Software engineering portfolio of Md. Rafidul Islam: AI products, SaaS platforms, web and mobile apps built with Next.js, TypeScript, React Native and OpenAI.",
  },
  {
    path: "/services",
    label: "Services",
    title: "Services",
    description:
      "AI integration, web and SaaS development, Shopify themes, mobile apps, Chrome extensions, APIs, SEO and GEO by Md. Rafidul Islam.",
  },
  {
    path: "/blogs",
    label: "Blog",
    title: "Blog",
    description:
      "Hands-on articles by Md. Rafidul Islam on Next.js, TypeScript, tRPC, AI developer tools like MCP and Codex, and building modern web products.",
  },
  {
    path: "/contact",
    label: "Contact",
    title: "Contact",
    description:
      "Get in touch with Md. Rafidul Islam for full-time roles, freelance projects and collaborations. Replies within 24 hours on business days.",
  },
  {
    path: "/hire",
    label: "Interview me",
    title: "Interview me",
    description:
      "Hiring Md. Rafidul Islam? Ask your own interview questions and get answers from his real projects and experience, then send him the transcript.",
  },
  {
    path: "/hire/details",
    label: "Role details",
    title: "Role details",
    description:
      "Share the role or project you're hiring Md. Rafidul Islam for: type of work, timing, setup and contact details, in four quick steps.",
  },
  {
    path: "/match",
    label: "AI Job Match",
    title: "AI Job Match",
    description:
      "Paste a job description and get an honest, AI-generated match report against Md. Rafidul Islam's real experience and projects.",
  },
];

export const seoPageLabel = (path: string) =>
  SEO_PAGES.find((p) => p.path === path)?.label ?? path;

/** "Projects" + "Md. Rafidul Islam" → "Projects | Md. Rafidul Islam", unless the title already names it. */
export const withSuffix = (title: string, suffix: string) =>
  !suffix || title.toLowerCase().includes(suffix.toLowerCase()) ? title : `${title} | ${suffix}`;
