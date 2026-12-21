import type { Metadata } from "next";
import { pageMetadata } from "@/app/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Role details",
  path: "/hire/details",
  description:
    "Share the role or project you're hiring Md. Rafidul Islam for: type of work, timing, setup and contact details, in four quick steps.",
});

export default function HireDetailsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
