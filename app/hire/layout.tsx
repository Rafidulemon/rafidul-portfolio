import type { Metadata } from "next";
import { pageSeo } from "@/app/lib/seo";

export function generateMetadata(): Promise<Metadata> {
  return pageSeo("/hire");
}

export default function HireLayout({ children }: { children: React.ReactNode }) {
  return children;
}
