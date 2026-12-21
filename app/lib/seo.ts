import type { Metadata } from "next";
import { getContent } from "./content/store";
import { absoluteMedia } from "./schema";
import { SEO_PAGES, withSuffix, type SeoPath } from "./seo-pages";
import { SITE_NAME, SITE_URL } from "./site";
import type { SeoInfo } from "@/types/content";

/**
 * Page metadata built from admin → SEO & search, so titles, descriptions, the share image,
 * noindex and verification codes change without a deploy.
 */

/** The built-in 1200×630 card with the portrait (public/og-default.jpg). */
export const DEFAULT_SHARE_IMAGE = "/og-default.jpg";

const RSS = { "application/rss+xml": [{ url: "/blogs/rss.xml", title: `${SITE_NAME} – Blog` }] };

function shareImages(seo: SeoInfo) {
  if (seo.share_image) return [{ url: absoluteMedia(seo.share_image), alt: SITE_NAME }];
  return [{ url: DEFAULT_SHARE_IMAGE, width: 1200, height: 630, alt: `${SITE_NAME} – portfolio` }];
}

export const getSeo = () => getContent("seo");

/** Site-wide defaults and the homepage's own title and description. */
export async function rootMetadata(): Promise<Metadata> {
  const seo = await getSeo();
  const images = shareImages(seo);
  const suffix = seo.title_suffix || SITE_NAME;
  const { google, bing } = seo.verification;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: seo.home_title, template: `%s | ${suffix}` },
    description: seo.home_description,
    applicationName: SITE_NAME,
    keywords: seo.keywords,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: "/",
      title: seo.home_title,
      description: seo.home_description,
      locale: "en_US",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.home_title,
      description: seo.home_description,
      images,
    },
    alternates: { canonical: "/", types: RSS },
    verification: {
      ...(google && { google }),
      ...(bing && { other: { "msvalidate.01": bing } }),
    },
  };
}

/**
 * Metadata for one of the editable pages. Child segments replace (not merge) the parent's
 * openGraph/twitter objects, so each page sets them in full.
 */
export async function pageSeo(path: SeoPath, extra?: Partial<Metadata>): Promise<Metadata> {
  const seo = await getSeo();
  const fallback = SEO_PAGES.find((p) => p.path === path)!;
  const page = seo.pages.find((p) => p.path === path);
  const title = withSuffix(page?.title || fallback.title, seo.title_suffix);
  const description = page?.description || fallback.description;
  const images = shareImages(seo);
  return {
    // Absolute, so nested layouts (e.g. /hire/details) can't add the suffix twice.
    title: { absolute: title },
    description,
    alternates: { canonical: path, ...extra?.alternates },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: path,
      title,
      description,
      locale: "en_US",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
    ...(page?.noindex && { robots: { index: false, follow: true } }),
  };
}

export const blogListAlternates = { types: RSS };

/** Pages hidden from search in admin: left out of the sitemap. */
export async function noindexPaths(): Promise<Set<string>> {
  const seo = await getSeo();
  return new Set(seo.pages.filter((p) => p.noindex).map((p) => p.path));
}
