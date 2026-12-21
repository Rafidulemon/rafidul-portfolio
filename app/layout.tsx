import type { Metadata, Viewport } from "next";
import { Fira_Code, M_PLUS_1p, Poppins } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import SiteChrome from "./components/layout/SiteChrome";
import { getContent } from "./lib/content/store";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "./lib/site";
import { jsonLd, siteGraph } from "./lib/schema";

// Self-hosted by next/font: no request to Google at runtime and no layout shift.
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});
const mplus = M_PLUS_1p({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mplus",
  display: "swap",
});
const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira-code",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Md. Rafidul Islam",
    "Rafid",
    "Full-stack engineer Bangladesh",
    "Next.js developer",
    "React Native developer",
    "AI engineer",
    "RAG",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  // Share images come from app/opengraph-image.tsx (and per-post ones under /blogs).
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: "/",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": [{ url: "/blogs/rss.xml", title: `${SITE_NAME} – Blog` }] },
  },
  verification: { google: "5wiKa8lQKL-XM3zooTfAV2af_gLy8uoYkPWNczGPb9s" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eaf9ff" },
    { media: "(prefers-color-scheme: dark)", color: "#020203" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [contact, about] = await Promise.all([getContent("contact"), getContent("about")]);
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${poppins.variable} ${mplus.variable} ${firaCode.variable}`}
    >
      <body className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#eaf9ff] via-[#fefefe] to-[#d4f3ff] font-sans text-black antialiased dark:from-[#020203] dark:via-[#04060b] dark:to-[#010102] dark:text-white">
        {/* In the server HTML so crawlers that don't run JavaScript still read it. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(siteGraph(contact, about)) }}
        />
        <ThemeProvider defaultTheme="dark" attribute="class">
          <SiteChrome contact={contact}>
            {children}
          </SiteChrome>
        </ThemeProvider>
      </body>
    </html>
  );
}
