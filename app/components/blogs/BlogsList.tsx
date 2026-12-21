"use client";
import { useState } from "react";
import BlogCard from "../cards/BlogCard";
import PageTitle from "../typography/PageTitle";
import type { PublicBlog } from "@/app/lib/blog/store";

/**
 * Every post is rendered in the HTML (no "Load more"), so crawlers can follow a link to each
 * one. Search only filters what's already on the page.
 */
const BlogsList = ({ blogs }: { blogs: PublicBlog[] }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const q = searchTerm.trim().toLowerCase();

  const filteredBlogs = blogs
    .filter(
      (blog) =>
        !q ||
        blog.title.toLowerCase().includes(q) ||
        blog.description_summary.toLowerCase().includes(q) ||
        blog.tags.some((t) => t.toLowerCase().includes(q))
    )
    .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()); // newest first

  return (
    <div className="w-full">
      <PageTitle
        eyebrow="Writing"
        name="Blog &"
        highlight="articles"
        description="Notes on Next.js, AI and building software products."
      />
      <div className="my-4 flex w-full flex-row items-center justify-between gap-4">
        <p className="text-sm text-gray-600 dark:text-gray-400" aria-live="polite">
          {q ? `${filteredBlogs.length} of ${blogs.length} posts` : `${blogs.length} posts`}
        </p>
        <input
          type="search"
          aria-label="Search blog posts"
          placeholder="Search posts…"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-lg border border-primary bg-white px-3 py-2 text-[12px] text-black focus:border-cyan-900 focus:outline-none dark:bg-black dark:text-white md:w-[300px] md:text-[16px]"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 md:mb-4 md:mt-10 md:grid-cols-2 min-[1100px]:grid-cols-3">
        {filteredBlogs.map((blog) => (
          <BlogCard
            key={blog.id}
            slug={blog.slug}
            title={blog.title}
            description_summary={blog.description_summary}
            date={blog.date}
            image={blog.image}
            tags={blog.tags}
          />
        ))}
      </div>
      {filteredBlogs.length === 0 && (
        <p className="mt-10 text-center text-gray-600 dark:text-gray-400">No posts match “{searchTerm}”.</p>
      )}
    </div>
  );
};

export default BlogsList;
