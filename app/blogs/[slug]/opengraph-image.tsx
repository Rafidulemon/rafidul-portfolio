import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard } from "@/app/_og/card";
import { loadPost } from "@/app/lib/blog/post";
import { legacyById } from "@/app/lib/blog/store";
import { SITE_URL } from "@/app/lib/site";

export const alt = "Blog post by Md. Rafidul Islam";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: { slug: string } }) {
  // Old numeric links still resolve, so their previews look right too.
  const slug = legacyById(params.slug)?.slug ?? params.slug;
  const post = await loadPost(slug);
  return new ImageResponse(
    (
      <OgCard
        eyebrow="Blog"
        title={post?.title ?? "Md. Rafidul Islam – Blog"}
        subtitle={post ? `${post.date} · ${post.author}` : undefined}
        footer={`${new URL(SITE_URL).host}/blogs`}
      />
    ),
    size
  );
}
