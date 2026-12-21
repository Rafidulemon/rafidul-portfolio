"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import { SEO_PAGES, withSuffix } from "@/app/lib/seo-pages";
import { SITE_NAME, SITE_URL } from "@/app/lib/site";
import type { SeoInfo } from "@/types/content";
import { Badge, CheckRow, api, cx, inputCls, surfaceCls } from "./ui";

/** Google cuts titles at about 600px (~60 characters) and descriptions at ~160 characters. */
const TITLE_MAX = 60;
const DESC_MAX = 160;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

const host = SITE_URL.replace(/^https?:\/\//, "");
// "Md. Rafidul Islam" → "rafidul islam": what a name search has to match.
const CORE_NAME = SITE_NAME.replace(/^md\.?\s*/i, "").toLowerCase();

function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const state = value === 0 ? "fail" : value > max ? "warn" : value < max * 0.5 ? "warn" : "ok";
  return (
    <span
      className={cx(
        "text-xs tabular-nums",
        state === "ok" ? "text-emerald-600 dark:text-emerald-400" : state === "warn" ? "text-amber-600 dark:text-amber-400" : "text-red-500"
      )}
      title={`${label}: aim for ${Math.round(max * 0.5)}–${max} characters`}
    >
      {label} {value}/{max}
    </span>
  );
}

export default function SeoTools({ data }: { data: SeoInfo }) {
  const [socials, setSocials] = useState<number | null>(null);
  const [path, setPath] = useState("/");

  useEffect(() => {
    api<{ data: { socials: { url: string }[] } }>("/api/admin/content/contact").then((res) => {
      if (res.ok) setSocials(res.data.data.socials.filter((s) => /^https:\/\//.test(s.url)).length);
    });
  }, []);

  const preview = useMemo(() => {
    if (path === "/") return { title: data.home_title, description: data.home_description, url: SITE_URL, noindex: false };
    const fallback = SEO_PAGES.find((p) => p.path === path)!;
    const page = data.pages.find((p) => p.path === path);
    return {
      title: withSuffix(page?.title || fallback.title, data.title_suffix),
      description: page?.description || fallback.description,
      url: `${SITE_URL}${path}`,
      noindex: !!page?.noindex,
    };
  }, [data, path]);

  const title = data.home_title.toLowerCase();
  const desc = data.home_description.toLowerCase();
  const profiles = (socials ?? 0) + data.person.other_profiles.filter(Boolean).length;
  const hidden = data.pages.filter((p) => p.noindex).map((p) => SEO_PAGES.find((x) => x.path === p.path)?.label ?? p.path);
  const shortDescs = data.pages.filter((p) => p.description.trim().length < 50).length;

  return (
    <div className="mb-6 grid gap-5 min-[1024px]:grid-cols-[1.15fr_1fr]">
      {/* Google preview */}
      <div className={cx(surfaceCls, "p-5")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-poppins font-semibold text-slate-900 dark:text-white">Google preview</h2>
          <select value={path} onChange={(e) => setPath(e.target.value)} aria-label="Page to preview" className={cx(inputCls, "w-auto py-1.5")}>
            <option value="/">Homepage</option>
            {SEO_PAGES.map((p) => (
              <option key={p.path} value={p.path}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 font-[arial,sans-serif] dark:border-white/[0.08] dark:bg-[#1f1f1f]">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white dark:border-white/10">
              <img src="/icon.png" alt="" className="h-full w-full object-cover" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-sm text-[#202124] dark:text-[#dadce0]">{SITE_NAME}</span>
              <span className="block truncate text-xs text-[#4d5156] dark:text-[#bdc1c6]">{preview.url}</span>
            </span>
          </div>
          <div className="mt-2 text-xl leading-snug text-[#1a0dab] dark:text-[#99c3ff]">{clip(preview.title, TITLE_MAX + 2)}</div>
          <p className="mt-1 text-sm leading-relaxed text-[#4d5156] dark:text-[#bdc1c6]">{clip(preview.description, DESC_MAX)}</p>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-3">
          <Meter value={preview.title.length} max={TITLE_MAX} label="Title" />
          <Meter value={preview.description.length} max={DESC_MAX} label="Description" />
          {preview.noindex && <Badge tone="red">Hidden from search</Badge>}
          <span className="text-xs text-slate-400">Updates as you type</span>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4 dark:border-white/[0.06]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Search tools</h3>
          <div className="mt-2 flex flex-wrap gap-2 text-sm">
            {[
              ["Search Console", "https://search.google.com/search-console"],
              ["Rich results test", `https://search.google.com/test/rich-results?url=${encodeURIComponent(SITE_URL)}`],
              ["Bing Webmaster", "https://www.bing.com/webmasters"],
              ["PageSpeed", `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(SITE_URL)}`],
              ["sitemap.xml", "/sitemap.xml"],
              ["llms.txt", "/llms.txt"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-slate-700 transition hover:border-cyan-500/60 hover:text-cyan-700 dark:border-white/[0.1] dark:text-slate-300 dark:hover:text-cyan-300"
              >
                {label} ↗
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Name search checklist */}
      <div className={cx(surfaceCls, "p-5")}>
        <h2 className="font-poppins font-semibold text-slate-900 dark:text-white">Ranking for your name</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">What helps Google show this site first when someone searches “{SITE_NAME}”.</p>
        <ul className="mt-2 divide-y divide-slate-100 dark:divide-white/[0.06]">
          <CheckRow
            state={title.startsWith(SITE_NAME.toLowerCase()) ? "ok" : title.includes(CORE_NAME) ? "warn" : "fail"}
            title="Homepage title starts with your name"
            detail="The strongest on-page signal for a name search."
          />
          <CheckRow
            state={desc.includes(CORE_NAME) ? "ok" : "warn"}
            title="Description mentions your name"
            detail="Google bolds the words a searcher typed."
          />
          <CheckRow
            state={profiles >= 4 ? "ok" : profiles >= 2 ? "warn" : "fail"}
            title={`${socials === null ? "…" : profiles} profiles linked to you`}
            detail="LinkedIn, GitHub and other profiles (Contact details + “Other profiles”). Each should link back to this site, so Google can tell which Md. Rafidul Islam this is."
          />
          <CheckRow
            state={data.verification.google ? "ok" : "fail"}
            title="Verified in Google Search Console"
            detail="Submit sitemap.xml there and use URL Inspection → Request indexing after big changes."
          />
          <CheckRow
            state={data.verification.bing ? "ok" : "warn"}
            title="Verified in Bing Webmaster Tools"
            detail="Bing powers ChatGPT search and Copilot. It can import your site from Search Console in one click."
          />
          <CheckRow
            state={data.person.name_variants.length >= 2 ? "ok" : "warn"}
            title="Name variants listed"
            detail="Spellings like “Md Rafidul Islam” and nicknames like “Rafid”."
          />
          {hidden.length > 0 && (
            <CheckRow state="warn" title={`Hidden from search: ${hidden.join(", ")}`} detail="Only hide pages on purpose." />
          )}
          {shortDescs > 0 && (
            <CheckRow state="warn" title={`${shortDescs} page description${shortDescs === 1 ? " is" : "s are"} very short`} detail="Aim for 120–160 characters." />
          )}
        </ul>
      </div>
    </div>
  );
}
