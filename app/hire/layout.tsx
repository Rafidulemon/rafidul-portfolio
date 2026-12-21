import type { Metadata } from "next";
import { pageMetadata } from "@/app/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Interview me",
  path: "/hire",
  description:
    "Hiring Md. Rafidul Islam? Ask your own interview questions and get answers from his real projects and experience, then send him the transcript.",
});

export default function HireLayout({ children }: { children: React.ReactNode }) {
  return children;
}
