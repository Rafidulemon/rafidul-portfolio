import { getContent } from "../content/store";
import { displayDate, getPublishedPost, legacyBySlug, type PublicBlog } from "./store";

const DAY = 24 * 60 * 60 * 1000;

/** A post normalised for rendering, whether it is a legacy component or a Markdown post. */
export async function loadPost(slug: string) {
  const legacy = legacyBySlug(slug);
  if (legacy) {
    const meta = await getContent("blog_meta");
    if (meta.hidden.includes(legacy.id)) return null; // hidden from the admin panel
    return {
      kind: "legacy" as const,
      id: legacy.id,
      slug: legacy.slug,
      title: legacy.title,
      date: legacy.date,
      dateISO: new Date(legacy.date).toISOString(),
      author: legacy.author,
      image: legacy.image,
      summary: legacy.description_summary,
      tags: [] as string[],
      // Hand-coded posts don't record edits, so no "updated" date is claimed for them.
      updated: null as string | null,
      updatedISO: null as string | null,
      legacyComponent: legacy.description,
      markdown: "",
    };
  }
  const post = await getPublishedPost(slug);
  if (!post) return null;
  const published = new Date(post.published_at ?? post.created_at);
  const updated = new Date(post.updated_at);
  // Only show "Updated" for a real edit, not the save that published it.
  const edited = updated.getTime() - published.getTime() > DAY;
  return {
    kind: "db" as const,
    id: post.slug,
    slug: post.slug,
    title: post.title,
    date: displayDate(published),
    dateISO: published.toISOString(),
    author: post.author,
    image: post.cover,
    summary: post.summary,
    tags: post.tags,
    updated: edited ? displayDate(updated) : null,
    updatedISO: edited ? updated.toISOString() : null,
    legacyComponent: "",
    markdown: post.content,
  };
}

const STOP = new Set(
  "a an and are as at be by for from how in into is it its of on or that the this to what why with you your guide using new".split(" ")
);
const words = (b: Pick<PublicBlog, "title" | "description_summary" | "tags">) =>
  new Set(
    `${b.title} ${b.description_summary} ${b.tags.join(" ")}`
      .toLowerCase()
      .match(/[a-z0-9.+#-]{2,}/g)
      ?.filter((w) => !STOP.has(w)) ?? []
  );

/** Up to `n` other posts sharing the most words and tags with this one (newest first on ties). */
export function relatedPosts(slug: string, all: PublicBlog[], n = 3): PublicBlog[] {
  const current = all.find((b) => b.slug === slug);
  const mine = current ? words(current) : new Set<string>();
  return all
    .filter((b) => b.slug !== slug)
    .map((b) => {
      let score = 0;
      words(b).forEach((w) => mine.has(w) && (score += 1));
      if (current) score += 2 * b.tags.filter((t) => current.tags.includes(t)).length;
      return { b, score };
    })
    .sort((x, y) => y.score - x.score || new Date(y.b.dateISO).getTime() - new Date(x.b.dateISO).getTime())
    .slice(0, n)
    .map((x) => x.b);
}
