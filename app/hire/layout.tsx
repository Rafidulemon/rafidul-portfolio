import type { Metadata } from "next";
import { pageSeo } from "@/app/lib/seo";
import JsonLd from "@/app/components/seo/JsonLd";
import { breadcrumbs } from "@/app/lib/schema";

export function generateMetadata(): Promise<Metadata> {
  return pageSeo("/hire");
}

export default function HireLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Interview me", path: "/hire" }])} />
      {children}
    </>
  );
}
