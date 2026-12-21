import type { Metadata, Viewport } from "next";
import { Fira_Code, Inter, Poppins } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import SiteChrome from "./components/layout/SiteChrome";
import { getContent } from "./lib/content/store";
import { getSeo, rootMetadata } from "./lib/seo";
import { jsonLd, siteGraph } from "./lib/schema";

// Self-hosted by next/font: no request to Google at runtime and no layout shift.
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});
// Body text. A Latin-only variable font: the previous body font (M PLUS 1p, a Japanese font)
// shipped a 91 KB render-blocking stylesheet with 379 @font-face rules for Japanese glyphs.
const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira-code",
  display: "swap",
});

// Titles, descriptions, share image and verification codes come from admin → SEO & search.
export function generateMetadata(): Promise<Metadata> {
  return rootMetadata();
}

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
  const [contact, about, seo, settings] = await Promise.all([
    getContent("contact"),
    getContent("about"),
    getSeo(),
    getContent("settings"),
  ]);
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${poppins.variable} ${body.variable} ${firaCode.variable}`}
    >
      <body className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#eaf9ff] via-[#fefefe] to-[#d4f3ff] font-sans text-black antialiased dark:from-[#020203] dark:via-[#04060b] dark:to-[#010102] dark:text-white">
        {/* In the server HTML so crawlers that don't run JavaScript still read it. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(siteGraph(contact, about, seo)) }}
        />
        <ThemeProvider defaultTheme="dark" attribute="class">
          <SiteChrome contact={contact} chatQuestions={settings.chat_questions}>
            {children}
          </SiteChrome>
        </ThemeProvider>
      </body>
    </html>
  );
}
