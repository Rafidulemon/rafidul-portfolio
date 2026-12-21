import Link from "next/link";
import type { PublicBlog } from "@/app/lib/blog/store";

/** "Keep reading": links each post to related ones, so readers (and crawlers) can move on. */
export default function RelatedPosts({ posts }: { posts: PublicBlog[] }) {
  if (posts.length === 0) return null;
  return (
    <section aria-labelledby="related-heading" className="mt-10">
      <h2 id="related-heading" className="font-poppins text-xl font-semibold text-gray-900 dark:text-white">
        Keep reading
      </h2>
      <ul className="mt-4 grid gap-3 md:grid-cols-3">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/blogs/${p.slug}`}
              className="flex h-full flex-col rounded-2xl border border-black/10 bg-white/70 p-4 transition hover:-translate-y-0.5 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10 dark:border-white/10 dark:bg-white/[0.04]"
            >
              <span className="font-poppins text-sm font-semibold leading-snug text-gray-900 dark:text-white">{p.title}</span>
              <span className="mt-1.5 line-clamp-2 text-xs text-gray-600 dark:text-gray-400">{p.description_summary}</span>
              <time dateTime={p.dateISO} className="mt-auto pt-3 text-[11px] text-gray-500">
                {p.date}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
