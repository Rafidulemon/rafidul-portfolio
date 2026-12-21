import { mediaUrl } from "./media";
import { SITE_NAME, SITE_URL, absoluteUrl } from "./site";
import type { AboutInfo, ContactInfo, ProjectInfo, SeoInfo } from "@/types/content";

/**
 * schema.org structured data (JSON-LD). One Person entity with a stable @id that every page
 * points to, so search engines treat this site as the official page about Md. Rafidul Islam.
 */
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const absoluteMedia = (key: string) => {
  const url = mediaUrl(key);
  return url.startsWith("http") ? url : absoluteUrl(url);
};

/** Site-wide graph: the Person and the WebSite. Rendered once, in the root layout. */
export function siteGraph(contact: ContactInfo, about: AboutInfo, seo: SeoInfo) {
  const current = about.experience.find((x) => /present|current|now/i.test(x.period));
  const schools = Array.from(new Set(about.education.map((e) => e.institution.trim()).filter(Boolean)));
  // Every profile that is about this person. Matching profiles that link back here are what
  // let search engines connect the name to this site.
  const sameAs = Array.from(
    new Set(
      [...contact.socials.map((s) => s.url), ...seo.person.other_profiles].filter((u) =>
        /^https:\/\//.test(u)
      )
    )
  );
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: SITE_NAME,
        alternateName: seo.person.name_variants,
        url: SITE_URL,
        mainEntityOfPage: { "@id": `${absoluteUrl("/")}#profile` },
        image: {
          "@type": "ImageObject",
          url: absoluteMedia(seo.person.photo || "portfolio/images/about-photo.jpg"),
          caption: SITE_NAME,
        },
        jobTitle: seo.person.job_title,
        description: seo.person.bio || seo.home_description,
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
        ...(schools.length > 0 && {
          alumniOf: schools.map((name) => ({ "@type": "EducationalOrganization", name })),
        }),
        knowsAbout: seo.person.knows_about,
        knowsLanguage: ["bn", "en", "ja"],
        ...(contact.email && { email: `mailto:${contact.email}` }),
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: [
          "Rafid's portfolio",
          "Rafidul Islam portfolio",
          `${SITE_NAME} – Software Engineer Portfolio`,
        ],
        description: seo.home_description,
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

/** Breadcrumb trail (Home › Section › Page); Google can show it instead of the bare URL. */
export function breadcrumbs(items: { name: string; path: string }[]) {
  const trail = [{ name: "Home", path: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

/** /projects: the portfolio as a collection of works created by the Person. */
export function portfolioPage(input: ProjectInfo[]) {
  const url = absoluteUrl("/projects");
  // Featured work first, then client work, as on the page.
  const rank = (p: ProjectInfo) => (p.featured ? 0 : p.category === "professional" ? 1 : 2);
  const projects = [...input].sort((a, b) => rank(a) - rank(b));
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#portfolio`,
    url,
    name: `Software engineering portfolio of ${SITE_NAME}`,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": PERSON_ID },
    author: { "@id": PERSON_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: projects.length,
      itemListElement: projects.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "CreativeWork",
          name: p.project_title,
          description: p.project_details,
          ...(p.src && { image: absoluteMedia(p.src) }),
          ...(/^https:\/\//.test(p.live_link ?? "") && { url: p.live_link }),
          ...(/^https:\/\//.test(p.github_link ?? "") && { sameAs: p.github_link }),
          keywords: p.stack.join(", "),
          creator: { "@id": PERSON_ID },
        },
      })),
    },
  };
}

/** Safe to drop into <script type="application/ld+json">. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
