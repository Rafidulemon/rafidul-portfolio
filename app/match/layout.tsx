import type { Metadata } from "next";
import { pageSeo } from "@/app/lib/seo";

export function generateMetadata(): Promise<Metadata> {
  return pageSeo("/match");
}

export default function MatchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
