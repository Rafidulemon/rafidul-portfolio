import type { Metadata } from "next";
import { pageSeo } from "@/app/lib/seo";

export function generateMetadata(): Promise<Metadata> {
  return pageSeo("/hire/details");
}

export default function HireDetailsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
