import type { Metadata } from "next";
import { blogListAlternates, pageSeo } from "@/app/lib/seo";
import BlogsList from "../components/blogs/BlogsList";
import { getPublicBlogs } from "../lib/blog/store";
import JsonLd from "../components/seo/JsonLd";
import { breadcrumbs } from "../lib/schema";

export function generateMetadata(): Promise<Metadata> {
  return pageSeo("/blogs", { alternates: blogListAlternates });
}

const BlogsPage = async () => {
  const blogs = await getPublicBlogs();
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Blog", path: "/blogs" }])} />
      <BlogsList blogs={blogs} />
    </>
  );
};

export default BlogsPage;
