import { getPublicBlogs } from "@/app/lib/blog/store";
import { mediaUrl } from "@/app/lib/media";
import { SITE_NAME, absoluteUrl } from "@/app/lib/site";

export const revalidate = 3600;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** RSS 2.0 feed of the published posts, for feed readers and aggregators. */
export async function GET() {
  const posts = await getPublicBlogs();
  const items = posts
    .map((p) => {
      const url = absoluteUrl(`/blogs/${p.slug}`);
      const image = p.image ? mediaUrl(p.image) : "";
      const imageUrl = image.startsWith("http") ? image : image ? absoluteUrl(image) : "";
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(p.dateISO).toUTCString()}</pubDate>
      <description>${esc(p.description_summary)}</description>${p.tags.map((t) => `\n      <category>${esc(t)}</category>`).join("")}${
        imageUrl ? `\n      <enclosure url="${esc(imageUrl)}" type="image/${/\.png$/i.test(imageUrl) ? "png" : "jpeg"}" length="0" />` : ""
      }
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(`${SITE_NAME} – Blog`)}</title>
    <link>${absoluteUrl("/blogs")}</link>
    <atom:link href="${absoluteUrl("/blogs/rss.xml")}" rel="self" type="application/rss+xml" />
    <description>Notes on Next.js, AI and building software products, by ${esc(SITE_NAME)}.</description>
    <language>en</language>
    <lastBuildDate>${new Date(posts[0]?.dateISO ?? Date.now()).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
