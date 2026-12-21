import type { Metadata } from "next";
import { pageSeo } from "@/app/lib/seo";
import ServicesSection from "../components/services/ServicesSection";
import { getContent } from "../lib/content/store";
import JsonLd from "../components/seo/JsonLd";
import { breadcrumbs } from "../lib/schema";

export function generateMetadata(): Promise<Metadata> {
  return pageSeo("/services");
}

const ServicesPage = async () => {
  const services = await getContent("services");
  return (
    <>
      <JsonLd data={breadcrumbs([{ name: "Services", path: "/services" }])} />
      <ServicesSection services={services} titleAs="h1" showProcess showCta />
    </>
  );
};

export default ServicesPage;
