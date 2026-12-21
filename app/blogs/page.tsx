import type { Metadata } from "next";
import { pageMetadata } from "@/app/lib/site";
import BlogsList from "../components/blogs/BlogsList";
import { getPublicBlogs } from "../lib/blog/store";

const base = pageMetadata({
  title: "Blog",
  path: "/blogs",
  description:
    "Hands-on articles by Md. Rafidul Islam on Next.js, TypeScript, tRPC, AI developer tools like MCP and Codex, and building modern web products.",
});

export const metadata: Metadata = {
  ...base,
  alternates: {
    ...base.alternates,
    types: { "application/rss+xml": [{ url: "/blogs/rss.xml", title: "Md. Rafidul Islam – Blog" }] },
  },
};

const BlogsPage = async () => {
  const blogs = await getPublicBlogs();
  return <BlogsList blogs={blogs} />;
};

export default BlogsPage;
