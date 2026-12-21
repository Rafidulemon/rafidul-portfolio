/**
 * The one public address of the site. Canonical links, Open Graph URLs, the sitemap and
 * robots.txt all come from here, so search engines only ever see a single domain.
 *
 * Set NEXT_PUBLIC_SITE_URL only when the site moves to a custom domain. Any other *.vercel.app
 * address (an old project name, a preview URL) is ignored, so it can never become canonical.
 */
const DEFAULT_SITE_URL = "https://rafidulemon.vercel.app";

function resolveSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().replace(/\/+$/, "");
  if (!raw) return DEFAULT_SITE_URL;
  try {
    const url = new URL(raw);
    if (url.hostname.endsWith(".vercel.app") && url.origin !== DEFAULT_SITE_URL) return DEFAULT_SITE_URL;
    return url.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "Md. Rafidul Islam";
/** Defaults for admin → SEO & search (used until that section is saved). */
// Under 60 characters so Google shows it whole; the name comes first for name searches.
export const SITE_TITLE = "Md. Rafidul Islam – Full-Stack Software Engineer Portfolio";
export const SITE_DESCRIPTION =
  "Software engineer portfolio of Md. Rafidul Islam (Rafid), a full-stack and AI engineer in Dhaka: 20+ web, mobile and AI products in Next.js and React Native.";

/**
 * Total projects shipped, shown in the site's stats. More than the projects listed on the
 * site, since client and internal work can't all be shown.
 */
export const PROJECTS_SHIPPED = "20+";

/** Absolute URL for a site path ("/blogs/x" → "https://…/blogs/x"). */
export const absoluteUrl = (path = "/") =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
