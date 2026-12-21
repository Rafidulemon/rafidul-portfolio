import { readFileSync } from "node:fs";

// Old blog links used numeric ids (/blogs/17). Send them permanently to the readable slug.
const legacyBlogs = JSON.parse(readFileSync(new URL("./app/data/blogs.json", import.meta.url), "utf8"));
const blogRedirects = legacyBlogs.map((b) => ({
  source: `/blogs/${b.id}`,
  destination: `/blogs/${b.slug}`,
  permanent: true,
}));

const mediaBase = (process.env.S3_PUBLIC_BASE_URL || "").trim().replace(/\/+$/, "");
const mediaHost = mediaBase ? new URL(mediaBase) : null;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Exposes the R2 public URL to client components (see app/lib/media.ts).
  env: { NEXT_PUBLIC_MEDIA_BASE: mediaBase },
  images: {
    remotePatterns: mediaHost
      ? [{ protocol: mediaHost.protocol.replace(":", ""), hostname: mediaHost.hostname, pathname: "/portfolio/**" }]
      : [],
  },
  async redirects() {
    return [
      // The old (non-functional) login page lived here.
      { source: "/auth/login", destination: "/admin/login", permanent: true },
      ...blogRedirects,
    ];
  },
};

export default nextConfig;
