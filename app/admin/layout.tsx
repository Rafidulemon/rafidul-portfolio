import type { Metadata } from "next";

// The admin area must never appear in search results.
export const metadata: Metadata = {
  title: { absolute: "Admin · Rafid's portfolio" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased dark:bg-[#07090d] dark:text-slate-100">
      {children}
    </div>
  );
}
