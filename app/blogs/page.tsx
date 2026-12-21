import type { Metadata } from "next";
import { blogListAlternates, pageSeo } from "@/app/lib/seo";
import BlogsList from "../components/blogs/BlogsList";
import { getPublicBlogs } from "../lib/blog/store";

export function generateMetadata(): Promise<Metadata> {
  return pageSeo("/blogs", { alternates: blogListAlternates });
}

const BlogsPage = async () => {
  const blogs = await getPublicBlogs();
  return <BlogsList blogs={blogs} />;
};

export default BlogsPage;
