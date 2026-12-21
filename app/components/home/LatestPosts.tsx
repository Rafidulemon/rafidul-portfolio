import Link from "next/link";
import { MdArrowOutward } from "react-icons/md";
import BlogCard from "../cards/BlogCard";
import type { PublicBlog } from "@/app/lib/blog/store";

export default function LatestPosts({ posts }: { posts: PublicBlog[] }) {
  if (posts.length === 0) return null;
  return (
    <section aria-labelledby="posts-heading" className="mx-auto w-full max-w-6xl sm:my-8 md:my-12 lg:my-16">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-cyan-700 dark:text-cyan-300">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
          Writing
        </span>
        <h2
          id="posts-heading"
          className="mt-4 font-poppins text-3xl font-bold text-gray-900 dark:text-white md:text-4xl lg:text-5xl"
        >
          Latest{" "}
          <span className="bg-gradient-to-r from-cyan-500 to-teal-400 bg-clip-text text-transparent">posts</span>
        </h2>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((b) => (
          <BlogCard
            key={b.slug}
            slug={b.slug}
            title={b.title}
            description_summary={b.description_summary}
            date={b.date}
            image={b.image}
            tags={b.tags}
          />
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <Link
          href="/blogs"
          className="group flex items-center gap-2 rounded-full border border-cyan-500/40 px-6 py-2 text-sm font-medium text-cyan-700 transition hover:bg-cyan-500/10 dark:text-cyan-300"
        >
          All posts
          <MdArrowOutward className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
