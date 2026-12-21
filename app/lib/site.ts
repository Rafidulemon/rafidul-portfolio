/**
 * The one public address of the site. Canonical links, Open Graph URLs, the sitemap and
 * robots.txt all come from here, so search engines only ever see a single domain.
 *
 * Set NEXT_PUBLIC_SITE_URL when the site moves to a custom domain. The old
 * rafidul-portfolio.vercel.app address only redirects here, so it is never used as canonical.
 */
const DEFAULT_SITE_URL = "https://rafidulemon.vercel.app";
const LEGACY_HOSTS = new Set(["rafidul-portfolio.vercel.app", "www.rafidul-portfolio.vercel.app"]);

function resolveSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().replace(/\/+$/, "");
  if (!raw) return DEFAULT_SITE_URL;
  try {
    const url = new URL(raw);
    if (LEGACY_HOSTS.has(url.hostname)) return DEFAULT_SITE_URL;
    return url.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "Md. Rafidul Islam";
export const SITE_TITLE = "Md. Rafidul Islam – Full-Stack Engineer (Next.js, React Native, AI)";
export const SITE_DESCRIPTION =
  "Portfolio of Md. Rafidul Islam (Rafid), a full-stack engineer in Dhaka building AI-powered web and mobile products with Next.js, TypeScript and React Native.";

/**
 * Total projects shipped, shown in the site's stats. More than the projects listed on the
 * site, since client and internal work can't all be shown.
 */
export const PROJECTS_SHIPPED = "20+";

/** Absolute URL for a site path ("/blogs/x" → "https://…/blogs/x"). */
export const absoluteUrl = (path = "/") =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * Metadata for a top-level page. Child segments replace (not merge) the parent's
 * openGraph/twitter objects, so each page sets them in full.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}) {
  const fullTitle = `${title} | ${SITE_NAME}`;
  return {
    // Absolute, so nested layouts (e.g. /hire/details) can't lose the "| name" suffix.
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website" as const,
      siteName: SITE_NAME,
      url: path,
      title: fullTitle,
      description,
      locale: "en_US",
    },
    twitter: { card: "summary_large_image" as const, title: fullTitle, description },
  };
}
