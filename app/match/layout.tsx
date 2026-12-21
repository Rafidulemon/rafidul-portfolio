import type { Metadata } from "next";
import { pageSeo } from "@/app/lib/seo";
import JsonLd from "@/app/components/seo/JsonLd";
import { breadcrumbs } from "@/app/lib/schema";

export function generateMetadata(): Promise<Metadata> {
  return pageSeo("/match");
}

export default function MatchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "AI Job Match", path: "/match" }])} />
      {children}
    </>
  );
}
