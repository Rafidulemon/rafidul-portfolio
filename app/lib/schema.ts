import { mediaUrl } from "./media";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from "./site";
import type { AboutInfo, ContactInfo } from "@/types/content";

/**
 * schema.org structured data (JSON-LD). One Person entity with a stable @id that every page
 * points to, so search engines treat this site as the official page about Md. Rafidul Islam.
 */
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

const absoluteMedia = (key: string) => {
  const url = mediaUrl(key);
  return url.startsWith("http") ? url : absoluteUrl(url);
};

/** Site-wide graph: the Person and the WebSite. Rendered once, in the root layout. */
export function siteGraph(contact: ContactInfo, about?: AboutInfo) {
  const current = about?.experience.find((x) => /present|current|now/i.test(x.period));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: SITE_NAME,
        alternateName: ["Rafid", "Rafidul Islam", "Md Rafidul Islam", "Rafidul Emon"],
        url: SITE_URL,
        image: absoluteMedia("portfolio/images/about-photo.jpg"),
        jobTitle: "Full-Stack Software Engineer",
        description: SITE_DESCRIPTION,
        ...(current && {
          worksFor: {
            "@type": "Organization",
            name: current.company,
            ...(current.url && { url: current.url }),
          },
        }),
        address: {
          "@type": "PostalAddress",
          addressLocality: "Dhaka",
          addressCountry: "BD",
        },
        alumniOf: { "@type": "CollegeOrUniversity", name: "BRAC University" },
        knowsAbout: [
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
        knowsLanguage: ["bn", "en", "ja"],
        sameAs: contact.socials.map((s) => s.url).filter((u) => /^https:\/\//.test(u)),
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: ["Rafid's portfolio", "Rafidul Islam portfolio"],
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
        author: { "@id": PERSON_ID },
      },
    ],
  };
}

/** For the homepage and /about: this page is the profile of the Person. */
export function profilePage(path: string, name: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${absoluteUrl(path)}#profile`,
    url: absoluteUrl(path),
    name,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: { "@id": PERSON_ID },
    about: { "@id": PERSON_ID },
  };
}

export function blogPosting(post: {
  slug: string;
  title: string;
  summary: string;
  dateISO: string;
  updatedISO?: string | null;
  image: string;
}) {
  const url = absoluteUrl(`/blogs/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: post.title,
    description: post.summary || post.title,
    datePublished: post.dateISO,
    dateModified: post.updatedISO || post.dateISO,
    image: post.image ? absoluteMedia(post.image) : absoluteUrl(`/blogs/${post.slug}/opengraph-image`),
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
    isPartOf: { "@id": WEBSITE_ID },
    inLanguage: "en",
  };
}

/** Safe to drop into <script type="application/ld+json">. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
