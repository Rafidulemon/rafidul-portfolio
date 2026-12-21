export type ProjectInfo = {
  id: number;
  type: string;
  category: string;
  src: string;
  project_title: string;
  project_details: string;
  github_link?: string;
  live_link?: string;
  stack: string[];
  featured?: boolean;
  /** Shown instead of links when there's no public demo or code, e.g. "Private client work · demo on request". */
  access_note?: string;
};

export type BlogInfo = {
  id: string;
  title: string;
  date: string;
  description: string;
  description_summary: string;
  image: string;
  author: string;
};

export type SkillInfo = {
  id: number;
  skill_name: string;
  proficiency: "advanced" | "intermediate" | "beginner";
  icon: string;
  category: string;
  details: string;
  years_of_experience: number;
  percentage: number;
  group: "languages" | "frontend" | "backend" | "mobile" | "ai" | "tools";
};

export type ServiceIconKey =
  | "web"
  | "mobile"
  | "design"
  | "ai"
  | "saas"
  | "api"
  | "ab"
  | "performance"
  | "seo"
  | "geo"
  | "extension"
  | "shopify"
  | "consulting";

export type ServiceInfo = {
  id: number;
  iconKey: ServiceIconKey;
  featured: boolean;
  service_title: string;
  tagline: string;
  highlights: string[];
  tech: string[];
  service_details: string;
};

export type SocialLink = { platform: string; handle?: string; url: string };

export type ContactInfo = {
  full_name: string;
  title: string;
  location: string;
  time_zone: string;
  email: string;
  phone_primary: string;
  phone_secondary?: string;
  portfolio_url: string;
  availability: string;
  preferred_contact_methods: string[];
  response_time: string;
  office_hours: string;
  socials: SocialLink[];
  notes?: string;
};

export type AboutInfo = {
  name: string;
  summary: string;
  skills_summary: string;
  /** Legacy: no longer shown on the site. */
  skill_bars?: { label: string; level: number }[];
  personal: {
    occupation: string;
    date_of_birth: string;
    nationality: string;
    address: string;
  };
  education: { degree: string; institution: string; field: string; year: string }[];
  experience: {
    role: string;
    company: string;
    url?: string;
    period: string;
    note?: string;
    /** 2–3 results for the role, shown as bullets. */
    highlights?: string[];
  }[];
};

export type SiteInfo = {
  /** Long profile text. This is the knowledge base the AI assistant answers from. */
  profile: string;
  /** Keyword -> answer pairs used by the offline keyword chat fallback. */
  faqs: { keywords: string[]; answer: string }[];
};

/** Small bits of site copy, edited in admin → Site settings. */
export type SiteSettings = {
  /** "20+": more than the projects listed, since client work can't all be shown. */
  projects_shipped: string;
  client_markets: string;
  /** The rotating line under the hero name. */
  hero_roles: string[];
  languages: { name: string; level: string }[];
  /** Quick questions in the chat window, with their instant answers (Markdown). */
  chat_questions: { question: string; answer: string }[];
  interview_starters: { group: string; question: string }[];
  interview_follow_ups: string[];
};

/** Search appearance, edited in admin → SEO & search. */
export type SeoInfo = {
  /** The homepage <title>: the blue headline in Google. */
  home_title: string;
  home_description: string;
  /** Appended to other pages' titles ("Projects | <suffix>"). */
  title_suffix: string;
  keywords: string[];
  /** Default share image (Open Graph). Empty = the built-in portrait card. */
  share_image: string;
  /** The schema.org Person that search engines use to build a knowledge panel. */
  person: {
    job_title: string;
    bio: string;
    photo: string;
    name_variants: string[];
    knows_about: string[];
    /** Extra profile pages (sameAs) beyond the social links in Contact details. */
    other_profiles: string[];
  };
  pages: { path: string; title: string; description: string; noindex: boolean }[];
  verification: { google: string; bing: string };
};

/** Blog posts written in the admin (stored in Postgres, Markdown body). */
export type BlogPost = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  cover: string;
  tags: string[];
  author: string;
  status: "draft" | "published";
  published_at: string | null;
  created_at: string;
  updated_at: string;
};
