import type { ContentKey } from "@/app/lib/content/defaults";
import { SEO_PAGES, seoPageLabel } from "@/app/lib/seo-pages";

export type Option = { value: string; label: string };

export type Field =
  | { kind: "text" | "url" | "email"; name: string; label: string; help?: string; placeholder?: string }
  | { kind: "textarea" | "markdown"; name: string; label: string; help?: string; rows?: number; placeholder?: string }
  | { kind: "number"; name: string; label: string; help?: string; min?: number; max?: number; step?: number }
  | { kind: "select"; name: string; label: string; options: Option[]; help?: string }
  | { kind: "boolean"; name: string; label: string; help?: string }
  | { kind: "tags"; name: string; label: string; help?: string; placeholder?: string }
  | { kind: "lines"; name: string; label: string; help?: string; rows?: number }
  | { kind: "image"; name: string; label: string; help?: string }
  | { kind: "group"; name: string; label: string; fields: Field[] }
  | {
      kind: "list";
      name: string;
      label: string;
      help?: string;
      itemTitle: (item: any, index: number) => string;
      fields: Field[];
      blank: () => any;
    };

export type SectionSpec = {
  key: ContentKey;
  title: string;
  description: string;
  mode: "list" | "object";
  fields: Field[];
  /** Where to see the result on the public site. */
  publicPath: string;
  /** list mode only */
  itemTitle?: (item: any) => string;
  itemSubtitle?: (item: any) => string;
  itemImage?: (item: any) => string;
  blank?: (items: any[]) => any;
  noun?: string;
};

const nextId = (items: any[]) => items.reduce((m, i) => Math.max(m, Number(i.id) || 0), 0) + 1;

export const SECTIONS: Record<string, SectionSpec> = {
  skills: {
    key: "skills",
    title: "Skills",
    description: "Technologies shown in the Skills section on the homepage.",
    mode: "list",
    publicPath: "/#skills-heading",
    noun: "skill",
    itemTitle: (s) => s.skill_name || "Untitled skill",
    itemSubtitle: (s) => `${s.proficiency} · ${s.years_of_experience}+ yrs · ${s.group}`,
    itemImage: (s) => s.icon,
    blank: (items) => ({
      id: nextId(items),
      skill_name: "New skill",
      proficiency: "intermediate",
      icon: "",
      category: "",
      details: "",
      years_of_experience: 1,
      percentage: 50,
      group: "tools",
    }),
    fields: [
      { kind: "text", name: "skill_name", label: "Name" },
      {
        kind: "select",
        name: "proficiency",
        label: "Level",
        options: [
          { value: "advanced", label: "Advanced" },
          { value: "intermediate", label: "Intermediate" },
          { value: "beginner", label: "Learning (beginner)" },
        ],
      },
      {
        kind: "select",
        name: "group",
        label: "Group",
        help: "Which group of the homepage stack this skill is listed under.",
        options: [
          { value: "ai", label: "AI" },
          { value: "frontend", label: "Frontend" },
          { value: "mobile", label: "Mobile" },
          { value: "backend", label: "Backend & Data" },
          { value: "languages", label: "Languages" },
          { value: "tools", label: "Tools & DevOps" },
        ],
      },
      { kind: "number", name: "years_of_experience", label: "Years of experience", min: 0, max: 60, step: 1 },
      { kind: "image", name: "icon", label: "Logo / icon" },
      { kind: "text", name: "category", label: "Category (internal)", help: "e.g. framework, database. Used by the AI assistant." },
      { kind: "textarea", name: "details", label: "Short description", rows: 3 },
      { kind: "number", name: "percentage", label: "Percentage (internal)", min: 0, max: 100, step: 1, help: "Not shown on the site. Used for ordering in the AI keyword fallback." },
    ],
  },

  services: {
    key: "services",
    title: "Services",
    description: "What you offer. Featured services appear on the homepage; all appear on /services.",
    mode: "list",
    publicPath: "/services",
    noun: "service",
    itemTitle: (s) => s.service_title || "Untitled service",
    itemSubtitle: (s) => `${s.featured ? "Featured · " : ""}${s.tagline}`,
    blank: (items) => ({
      id: nextId(items),
      iconKey: "web",
      featured: false,
      service_title: "New service",
      tagline: "",
      highlights: [],
      tech: [],
      service_details: "",
    }),
    fields: [
      { kind: "text", name: "service_title", label: "Title" },
      {
        kind: "select",
        name: "iconKey",
        label: "Icon",
        options: [
          { value: "web", label: "Web" },
          { value: "ai", label: "AI" },
          { value: "saas", label: "SaaS" },
          { value: "mobile", label: "Mobile" },
          { value: "api", label: "API / backend" },
          { value: "design", label: "Design" },
          { value: "ab", label: "A/B testing" },
          { value: "performance", label: "Performance" },
          { value: "seo", label: "SEO" },
          { value: "geo", label: "GEO (AI answers)" },
          { value: "extension", label: "Browser extension" },
          { value: "shopify", label: "Shopify" },
          { value: "consulting", label: "Consulting" },
        ],
      },
      { kind: "boolean", name: "featured", label: "Show on the homepage", help: "Featured services are listed on the homepage; all services are on /services." },
      { kind: "text", name: "tagline", label: "Tagline", help: "One sentence under the title." },
      { kind: "lines", name: "highlights", label: "Highlights", help: "One per line (up to 8).", rows: 4 },
      { kind: "tags", name: "tech", label: "Technologies", placeholder: "Type and press Enter" },
      { kind: "textarea", name: "service_details", label: "Full description", help: "Shown under “How I work” and used by the AI assistant.", rows: 6 },
    ],
  },

  projects: {
    key: "projects",
    title: "Projects",
    description: "Work shown in the Projects section and on /projects. Mark one as featured for the large card.",
    mode: "list",
    publicPath: "/projects",
    noun: "project",
    itemTitle: (p) => p.project_title || "Untitled project",
    itemSubtitle: (p) => `${p.type} · ${p.category}${p.featured ? " · featured" : ""}`,
    itemImage: (p) => p.src,
    blank: (items) => ({
      id: nextId(items),
      type: "web",
      category: "personal",
      featured: false,
      src: "",
      project_title: "New project",
      project_details: "",
      github_link: "",
      live_link: "",
      stack: [],
    }),
    fields: [
      { kind: "text", name: "project_title", label: "Title" },
      {
        kind: "select",
        name: "type",
        label: "Type",
        options: [
          { value: "web", label: "Web" },
          { value: "ai", label: "AI" },
          { value: "mobile", label: "Mobile" },
        ],
      },
      {
        kind: "select",
        name: "category",
        label: "Origin",
        options: [
          { value: "professional", label: "Professional (client / employer work)" },
          { value: "personal", label: "Personal" },
        ],
      },
      { kind: "boolean", name: "featured", label: "Featured (large card)", help: "Only the first featured project in a list is shown large." },
      { kind: "image", name: "src", label: "Screenshot", help: "Landscape images (about 16:10) look best." },
      { kind: "textarea", name: "project_details", label: "Description", rows: 4 },
      { kind: "url", name: "live_link", label: "Live demo URL", placeholder: "https://…" },
      { kind: "url", name: "github_link", label: "GitHub URL", placeholder: "https://github.com/…" },
      {
        kind: "text",
        name: "access_note",
        label: "Access note (optional)",
        help: "Shown when there's no public demo or code, e.g. “Private client work · demo on request”. Remove dead links rather than leaving them.",
      },
      { kind: "tags", name: "stack", label: "Tech stack", placeholder: "Type and press Enter" },
    ],
  },

  contact: {
    key: "contact",
    title: "Contact details",
    description: "Shown on the Contact and About pages, in the footer, and known to the AI assistant (except phone numbers).",
    mode: "object",
    publicPath: "/contact",
    fields: [
      { kind: "text", name: "full_name", label: "Full name" },
      { kind: "text", name: "title", label: "Headline / role" },
      { kind: "email", name: "email", label: "Email" },
      { kind: "text", name: "phone_primary", label: "Primary phone" },
      { kind: "text", name: "phone_secondary", label: "Secondary phone (optional)" },
      { kind: "text", name: "location", label: "Location" },
      { kind: "text", name: "time_zone", label: "Time zone" },
      { kind: "url", name: "portfolio_url", label: "Portfolio URL" },
      { kind: "text", name: "availability", label: "Availability", help: "e.g. Open to full-time roles and freelance projects." },
      { kind: "text", name: "response_time", label: "Typical response time" },
      { kind: "text", name: "office_hours", label: "Office hours" },
      { kind: "tags", name: "preferred_contact_methods", label: "Preferred contact methods", placeholder: "email, phone…" },
      {
        kind: "list",
        name: "socials",
        label: "Social links",
        help: "Shown as icons in the footer and About page. Known platforms get their brand icon.",
        itemTitle: (s) => s.platform || "New link",
        blank: () => ({ platform: "GitHub", handle: "", url: "" }),
        fields: [
          {
            kind: "select",
            name: "platform",
            label: "Platform",
            options: ["Facebook", "Instagram", "GitHub", "LinkedIn", "Twitter", "YouTube"].map((p) => ({ value: p, label: p })),
          },
          { kind: "text", name: "handle", label: "Handle (optional)" },
          { kind: "url", name: "url", label: "URL", placeholder: "https://…" },
        ],
      },
      { kind: "textarea", name: "notes", label: "Notes for the AI assistant", rows: 3 },
    ],
  },

  about: {
    key: "about",
    title: "About",
    description: "Your bio, personal details, education and work history for the About page and homepage intro.",
    mode: "object",
    publicPath: "/about",
    fields: [
      { kind: "text", name: "name", label: "Display name" },
      { kind: "textarea", name: "summary", label: "Bio / intro paragraph", help: "Shown on the homepage hero and the About page.", rows: 5 },
      { kind: "textarea", name: "skills_summary", label: "“My professional skills” paragraph", rows: 5 },
      {
        kind: "group",
        name: "personal",
        label: "Personal details",
        fields: [
          { kind: "text", name: "occupation", label: "Occupation" },
          { kind: "text", name: "date_of_birth", label: "Date of birth", help: "Private: not shown on the public site." },
          { kind: "text", name: "nationality", label: "Nationality", help: "Private: not shown on the public site." },
          { kind: "text", name: "address", label: "Address" },
        ],
      },
      {
        kind: "list",
        name: "education",
        label: "Education",
        itemTitle: (e) => e.degree || "New entry",
        blank: () => ({ degree: "", institution: "", field: "", year: "" }),
        fields: [
          { kind: "text", name: "degree", label: "Degree / certificate" },
          { kind: "text", name: "institution", label: "Institution" },
          { kind: "text", name: "field", label: "Field of study" },
          { kind: "text", name: "year", label: "Passing year" },
        ],
      },
      {
        kind: "list",
        name: "experience",
        label: "Work experience (newest first)",
        itemTitle: (x) => `${x.role || "Role"} · ${x.company || ""}`,
        blank: () => ({ role: "", company: "", url: "", period: "", note: "", highlights: [] }),
        fields: [
          { kind: "text", name: "role", label: "Role" },
          { kind: "text", name: "company", label: "Company" },
          { kind: "url", name: "url", label: "Company website", placeholder: "https://…" },
          { kind: "text", name: "period", label: "Period", placeholder: "From July 2025 to Present" },
          { kind: "text", name: "note", label: "One-line summary (optional)" },
          { kind: "lines", name: "highlights", label: "Results", help: "2–3 results for this role, one per line. Numbers help (users, speed, revenue).", rows: 3 },
        ],
      },
    ],
  },

  info: {
    key: "info",
    title: "My information (AI knowledge)",
    description: "The text your AI assistant answers from, plus keyword answers used when the AI is offline.",
    mode: "object",
    publicPath: "/",
    fields: [
      {
        kind: "markdown",
        name: "profile",
        label: "Profile",
        rows: 28,
        help: "Employers, dates, skills, education, projects. The assistant treats this as the source of truth about you, so keep it current. Phone numbers are never shared with visitors.",
      },
      {
        kind: "list",
        name: "faqs",
        label: "Keyword answers (offline fallback)",
        help: "Used only when the AI model is unavailable: if a visitor's message contains one of the keywords, this answer is sent.",
        itemTitle: (f) => (f.keywords?.length ? f.keywords.slice(0, 3).join(", ") : "New answer"),
        blank: () => ({ keywords: [], answer: "" }),
        fields: [
          { kind: "tags", name: "keywords", label: "Keywords", placeholder: "Type and press Enter" },
          { kind: "textarea", name: "answer", label: "Answer", rows: 4 },
        ],
      },
    ],
  },

  settings: {
    key: "settings",
    title: "Site settings",
    description:
      "Numbers and small bits of copy used around the site: homepage stats, the rotating roles, spoken languages, and the suggested questions in the chat and interview room.",
    mode: "object",
    publicPath: "/",
    fields: [
      {
        kind: "text",
        name: "projects_shipped",
        label: "Projects shipped",
        help: "Shown on the homepage, About and the interview card, e.g. 20+.",
      },
      {
        kind: "text",
        name: "client_markets",
        label: "Client markets",
        help: "Homepage stat, e.g. JP · UK. Leave empty to hide it.",
      },
      {
        kind: "lines",
        name: "hero_roles",
        label: "Rotating roles under your name",
        rows: 4,
        help: "One per line; they type out in turn on the homepage.",
      },
      {
        kind: "list",
        name: "languages",
        label: "Spoken languages",
        help: "Shown on About and on the interview card.",
        itemTitle: (l) => l.name || "New language",
        blank: () => ({ name: "", level: "" }),
        fields: [
          { kind: "text", name: "name", label: "Language" },
          { kind: "text", name: "level", label: "Level", placeholder: "Native, Fluent, Intermediate…" },
        ],
      },
      {
        kind: "list",
        name: "chat_questions",
        label: "Chat quick questions",
        help: "Buttons in the chat window. Clicking one shows your answer instantly, without the AI. Markdown links work; [[hire]] adds the interview card and [[contact]] the contact card.",
        itemTitle: (q) => q.question || "New question",
        blank: () => ({ question: "", answer: "" }),
        fields: [
          { kind: "text", name: "question", label: "Question" },
          { kind: "textarea", name: "answer", label: "Answer", rows: 4 },
        ],
      },
      {
        kind: "list",
        name: "interview_starters",
        label: "Interview room: first questions",
        help: "Suggested questions a hiring manager sees before asking anything.",
        itemTitle: (q) => q.question || "New question",
        blank: () => ({ group: "Experience", question: "" }),
        fields: [
          { kind: "text", name: "group", label: "Group", placeholder: "Warm-up, Experience, Technical…" },
          { kind: "text", name: "question", label: "Question" },
        ],
      },
      {
        kind: "lines",
        name: "interview_follow_ups",
        label: "Interview room: follow-up suggestions",
        rows: 4,
        help: "Offered after each answer, one per line.",
      },
    ],
  },

  seo: {
    key: "seo",
    title: "SEO & search",
    description:
      "How you appear in Google, Bing and AI answers: titles, descriptions, your share image, the facts that tie your name to this site, and search-engine verification.",
    mode: "object",
    publicPath: "/",
    fields: [
      {
        kind: "text",
        name: "home_title",
        label: "Homepage title",
        help: "The blue headline in Google. Start with your full name; Google shows about 55–60 characters.",
      },
      {
        kind: "text",
        name: "title_suffix",
        label: "Title suffix",
        help: "Added after other pages' titles (“Projects | …”). Skipped when a title already contains it.",
      },
      {
        kind: "textarea",
        name: "home_description",
        label: "Homepage description",
        rows: 3,
        help: "The grey text under the title. Mention your name, role and city; 120–160 characters.",
      },
      {
        kind: "image",
        name: "share_image",
        label: "Share image",
        help: "Shown when a link is shared on LinkedIn, WhatsApp, X or Slack. Use 1200×630. Leave empty for the built-in card with your portrait.",
      },
      {
        kind: "group",
        name: "person",
        label: "You, as search engines see you",
        fields: [
          { kind: "text", name: "job_title", label: "Job title" },
          {
            kind: "tags",
            name: "name_variants",
            label: "Other names people search for",
            help: "Spellings and nicknames: Rafid, Md Rafidul Islam, Rafidul Emon…",
            placeholder: "Type and press Enter",
          },
          {
            kind: "textarea",
            name: "bio",
            label: "One-line bio",
            rows: 2,
            help: "Who you are in one or two sentences. Used in your structured data (the facts behind a Google knowledge panel).",
          },
          {
            kind: "image",
            name: "photo",
            label: "Photo for search results",
            help: "A clear, square-ish headshot. Use the same photo as on LinkedIn and GitHub.",
          },
          {
            kind: "tags",
            name: "knows_about",
            label: "Topics you're known for",
            placeholder: "Type and press Enter",
          },
          {
            kind: "lines",
            name: "other_profiles",
            label: "Other profiles about you",
            rows: 4,
            help: "One https:// link per line: your company's team page, Medium, dev.to, Stack Overflow, Credly… Social links from Contact details are included automatically. Each profile should link back to this site.",
          },
        ],
      },
      {
        kind: "list",
        name: "pages",
        label: "Page titles and descriptions",
        help: "What Google shows for each page. A page you remove here uses its built-in text.",
        itemTitle: (p) => seoPageLabel(p.path),
        blank: () => ({ path: SEO_PAGES[0].path, title: "", description: "", noindex: false }),
        fields: [
          {
            kind: "select",
            name: "path",
            label: "Page",
            options: SEO_PAGES.map((p) => ({ value: p.path, label: `${p.label} (${p.path})` })),
          },
          { kind: "text", name: "title", label: "Title" },
          { kind: "textarea", name: "description", label: "Description", rows: 2 },
          {
            kind: "boolean",
            name: "noindex",
            label: "Hide from search engines",
            help: "Adds a noindex tag and removes the page from the sitemap.",
          },
        ],
      },
      {
        kind: "group",
        name: "verification",
        label: "Search engine verification",
        fields: [
          {
            kind: "text",
            name: "google",
            label: "Google Search Console",
            help: "Paste the code, or the whole <meta> tag, from Search Console → Settings → Ownership verification → HTML tag.",
          },
          {
            kind: "text",
            name: "bing",
            label: "Bing Webmaster Tools",
            help: "Bing also feeds ChatGPT search and Copilot. Paste the msvalidate.01 code or tag.",
          },
        ],
      },
      {
        kind: "tags",
        name: "keywords",
        label: "Meta keywords",
        help: "Google ignores this tag and Bing barely uses it. Titles, descriptions and content matter far more.",
        placeholder: "Type and press Enter",
      },
    ],
  },
};

export const SECTION_ORDER = ["projects", "skills", "services", "about", "contact", "info", "settings", "seo"] as const;
