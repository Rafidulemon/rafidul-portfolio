import type { MetadataRoute } from "next";
import { getPublicBlogs } from "./lib/blog/store";
import { noindexPaths } from "./lib/seo";
import { absoluteUrl } from "./lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    { url: absoluteUrl("/projects"), changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/services"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/blogs"), changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/hire"), changeFrequency: "yearly", priority: 0.7 },
    { url: absoluteUrl("/hire/details"), changeFrequency: "yearly", priority: 0.5 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.6 },
    { url: absoluteUrl("/match"), changeFrequency: "yearly", priority: 0.5 },
  ];

  let hidden = new Set<string>();
  try {
    hidden = await noindexPaths();
  } catch (error) {
    console.error("[sitemap] could not read SEO settings:", error);
  }
  const listed = pages.filter((p) => !hidden.has(new URL(p.url).pathname));

  let posts: MetadataRoute.Sitemap = [];
  try {
    const blogs = await getPublicBlogs();
    posts = blogs.map((b) => ({
      url: absoluteUrl(`/blogs/${b.slug}`),
      lastModified: new Date(b.dateISO),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    }));
  } catch (error) {
    console.error("[sitemap] could not list blog posts:", error);
  }
  return [...listed, ...posts];
}
