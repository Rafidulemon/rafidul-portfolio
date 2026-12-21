import type { Metadata } from "next";
import { pageMetadata } from "@/app/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "AI Job Match",
  path: "/match",
  description:
    "Paste a job description and get an honest, AI-generated match report against Md. Rafidul Islam's real experience and projects.",
});

export default function MatchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
