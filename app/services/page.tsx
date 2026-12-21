import type { Metadata } from "next";
import { pageMetadata } from "@/app/lib/site";
import ServicesSection from "../components/services/ServicesSection";
import { getContent } from "../lib/content/store";

export const metadata: Metadata = pageMetadata({
  title: "Services",
  path: "/services",
  description:
    "AI integration, web and SaaS development, Shopify themes, mobile apps, Chrome extensions, APIs, SEO and GEO by Md. Rafidul Islam.",
});

const ServicesPage = async () => {
  const services = await getContent("services");
  return <ServicesSection services={services} titleAs="h1" showProcess showCta />;
};

export default ServicesPage;
