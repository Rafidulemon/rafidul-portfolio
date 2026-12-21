import { jsonLd } from "@/app/lib/schema";

/** Structured data in the server HTML, so crawlers that don't run JavaScript still read it. */
export default function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}
