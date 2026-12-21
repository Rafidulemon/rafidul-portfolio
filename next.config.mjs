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

// ---------- security headers ----------
const isProd = process.env.NODE_ENV === "production";
// Vercel's preview toolbar needs vercel.live; production never loads it.
const isPreview = process.env.VERCEL_ENV === "preview";
const live = isPreview ? " https://vercel.live" : "";
const media = mediaHost ? ` ${mediaHost.origin}` : "";

/**
 * Content-Security-Policy. Next.js inlines its hydration scripts, so scripts need 'unsafe-inline'
 * (a nonce-based policy would make every page dynamic). The policy still blocks scripts and
 * frames from other origins, plugins, <base> hijacking, off-site form posts and framing of the site.
 * Only sent in production: the dev server relies on eval and websockets.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${live}`,
  `style-src 'self' 'unsafe-inline'${live}`,
  // Images can come from the R2 bucket or be linked from blog posts written in the admin.
  "img-src 'self' data: blob: https:",
  `font-src 'self' data:${isPreview ? " https://vercel.live https://assets.vercel.com" : ""}`,
  `connect-src 'self'${isPreview ? " https://vercel.live wss://ws-us3.pusher.com" : ""}`,
  `media-src 'self' blob:${media}`,
  // Blog posts embed a YouTube video and a video file from the R2 bucket.
  `frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com${media}${live}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  ...(isProd ? [{ key: "Content-Security-Policy", value: csp }] : []),
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The AI chat uses the microphone for voice input; nothing else needs device access.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Exposes the R2 public URL to client components (see app/lib/media.ts).
  env: { NEXT_PUBLIC_MEDIA_BASE: mediaBase },
  images: {
    remotePatterns: mediaHost
      ? [{ protocol: mediaHost.protocol.replace(":", ""), hostname: mediaHost.hostname, pathname: "/portfolio/**" }]
      : [],
  },
  async headers() {
    // The admin area: never cached (by browsers or CDNs), never indexed, never framed.
    const adminHeaders = [
      { key: "Cache-Control", value: "no-store, max-age=0" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "X-Frame-Options", value: "DENY" },
    ];
    return [
      { source: "/(.*)", headers: securityHeaders },
      { source: "/admin/:path*", headers: adminHeaders },
      { source: "/admin", headers: adminHeaders },
      { source: "/api/admin/:path*", headers: adminHeaders },
    ];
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
