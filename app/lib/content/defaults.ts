import skills from "../../data/skills.json";
import services from "../../data/services.json";
import projects from "../../data/projects.json";
import contact from "../../data/contact.json";
import faqs from "../../data/faqs.json";
import { rafidProfile } from "../../data/rafid-info";
import { siteSettingsDefaults } from "../../data/site-settings";
import { SEO_PAGES } from "../seo-pages";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "../site";
import type {
  AboutInfo,
  ContactInfo,
  ProjectInfo,
  SeoInfo,
  ServiceInfo,
  SiteInfo,
  SkillInfo,
} from "@/types/content";

/** Everything the site shipped with before the admin panel. Used until a section is saved. */
export const DEFAULTS = {
  skills: skills as unknown as SkillInfo[],
  services: services as unknown as ServiceInfo[],
  projects: projects as unknown as ProjectInfo[],
  contact: {
    ...(contact as unknown as ContactInfo),
    socials: [
      ...(contact as unknown as ContactInfo).socials,
      // The footer always showed Instagram; keep it editable instead of hard-coded.
      {
        platform: "Instagram",
        handle: "rafidulemon",
        url: "https://www.instagram.com/rafidulemon",
      },
    ],
  } as ContactInfo,
  about: {
    name: "Md. Rafidul Islam",
    summary:
      "I'm Rafid, a full-stack engineer in Dhaka building AI-powered web and mobile products with Next.js, TypeScript and React Native. In 4+ years I've shipped 20+ projects, with clients in Japan and the UK.",
    skills_summary:
      "I work across the stack: Next.js, React and TypeScript on the front end; Node.js, tRPC, Prisma and PostgreSQL on the back end; React Native and Expo for mobile; and OpenAI, LangChain and Pinecone for AI features such as RAG search and chat assistants. I design in Figma and deploy on Vercel.",
    personal: {
      occupation: "Full-Stack Software Engineer",
      // Kept for the admin panel; not shown on the public site.
      date_of_birth: "",
      nationality: "",
      address: "Mohammadpur, Dhaka, Bangladesh",
    },
    education: [
      {
        degree: "B.Sc. in Computer Science & Engineering",
        institution: "BRAC University",
        field: "Computer Science & Engineering",
        year: "2020",
      },
      {
        degree: "Higher Secondary Certificate",
        institution: "Govt. City College, Chittagong",
        field: "Science",
        year: "2015",
      },
      {
        degree: "Secondary School Certificate",
        institution: "Abdus Sobhan Rahat Ali High School, Patiya, Chittagong",
        field: "Science",
        year: "2013",
      },
    ],
    experience: [
      {
        role: "Software Engineer L2",
        company: "Echologyx Ltd.",
        url: "https://www.echologyx.com/",
        period: "From July 2026 to Present",
        note: "Senior full-stack developer for a UK-based e-commerce client.",
        highlights: [
          "Build and maintain full-stack e-commerce features, focused on performance, reliability and conversion.",
          "Work with the client's product, design and QA teams to ship improvements every sprint.",
        ],
      },
      {
        role: "Software Engineer",
        company: "Ninja Digital Innovations",
        url: "https://www.ninja-digital-innovations.com/",
        period: "From July 2025 to June 2026",
        highlights: [
          "Built and maintained full-stack web applications with a focus on performance and UI/UX.",
          "Worked with cross-functional teams to define, design and deliver features.",
        ],
      },
      {
        role: "Software Engineer (Remote)",
        company: "Brand Cloud Inc. Bangladesh",
        url: "https://bc-bangladesh.com/",
        period: "From August 2023 to June 2025",
        highlights: [
          "Developed multi-tenant SaaS platforms with AI-driven chat, using Next.js (App Router), tRPC, Prisma and NextAuth.",
          "Designed and optimised PostgreSQL and MySQL schemas.",
          "Integrated LINE, Slack and Chatwork for business messaging.",
        ],
      },
      {
        role: "Jr. Business Analyst",
        company: "SoftBD Ltd.",
        url: "https://www.softbdltd.com/",
        period: "From January 2023 to July 2023",
        highlights: [
          "Turned client requirements into actionable development plans.",
          "Bridged communication between engineering teams and stakeholders.",
        ],
      },
      {
        role: "Founder and CEO",
        company: "Carriastic",
        url: "https://www.linkedin.com/company/90535817/",
        period: "From January 2023 to August 2023",
        note: "Founded an HR agency and built its website.",
      },
      {
        role: "Trainee",
        company: "BJET",
        url: "https://bjet.org/",
        period: "From April 2022 to September 2022",
        note: "Bangladesh Japan ICT Engineers Training Program: software design, Japanese business culture and communication.",
      },
      {
        role: "Associate Software Engineer",
        company: "Nexkraft Limited",
        url: "https://nexkraft.com/",
        period: "From November 2021 to March 2022",
        highlights: [
          "Worked on web application development and API design.",
          "Built internal tools and client-facing features with a focus on reliability.",
        ],
      },
    ],
  } as AboutInfo,
  info: {
    profile: rafidProfile.trim(),
    faqs: faqs as SiteInfo["faqs"],
  } as SiteInfo,
  settings: siteSettingsDefaults,
  seo: {
    home_title: SITE_TITLE,
    home_description: SITE_DESCRIPTION,
    title_suffix: SITE_NAME,
    keywords: [
      "Md. Rafidul Islam",
      "Md Rafidul Islam",
      "Rafidul Islam",
      "Rafid",
      "Full-stack engineer Bangladesh",
      "Next.js developer",
      "React Native developer",
      "AI engineer",
    ],
    share_image: "",
    person: {
      job_title: "Full-Stack Software Engineer",
      bio: "Md. Rafidul Islam (Rafid) is a full-stack software engineer in Dhaka, Bangladesh, building AI-powered web and mobile products with Next.js, TypeScript and React Native.",
      photo: "portfolio/images/about-photo.jpg",
      name_variants: ["Rafid", "Rafidul Islam", "Md Rafidul Islam", "Rafidul Emon"],
      knows_about: [
        "Next.js",
        "React",
        "TypeScript",
        "React Native",
        "Node.js",
        "tRPC",
        "Prisma",
        "OpenAI",
        "LangChain",
        "Retrieval-augmented generation",
      ],
      other_profiles: [],
    },
    pages: SEO_PAGES.map(({ path, title, description }) => ({ path, title, description, noindex: false })),
    verification: { google: "5wiKa8lQKL-XM3zooTfAV2af_gLy8uoYkPWNczGPb9s", bing: "" },
  } as SeoInfo,
  // Legacy (hand-coded) blog posts hidden from the public site (unhide them in admin → Blogs).
  // Hidden by default: broad trend/news explainers that read as generic next to hands-on posts.
  blog_meta: { hidden: ["5", "6", "7", "8", "9", "10", "12", "13", "14", "18"] as string[] },
};

export type ContentMap = typeof DEFAULTS;
export type ContentKey = keyof ContentMap;
export const CONTENT_KEYS = Object.keys(DEFAULTS) as ContentKey[];
