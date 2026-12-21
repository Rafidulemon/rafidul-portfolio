"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const loadPalette = () => import("./SearchPalette");
const SearchPalette = dynamic(loadPalette, { ssr: false });

/**
 * Listens for Ctrl/Cmd+K and "open search" until the first use, then mounts the search palette
 * (which takes over from there). The palette's code is fetched once the browser is idle, so it
 * is not part of the initial page load but still opens instantly.
 */
export default function SearchLauncher() {
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (requested) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setRequested(true);
      }
    };
    const onOpen = () => setRequested(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-search", onOpen);
    };
  }, [requested]);

  useEffect(() => prefetchWhenIdle(loadPalette), []);

  return requested ? <SearchPalette initiallyOpen /> : null;
}

/** Fetch a lazily loaded chunk a few seconds after load, when the browser has nothing better to do. */
export function prefetchWhenIdle(load: () => Promise<unknown>, delay = 3500) {
  // Safari has no requestIdleCallback; fall back to a plain timeout there.
  const w = window as Window & {
    requestIdleCallback?: Window["requestIdleCallback"];
    cancelIdleCallback?: Window["cancelIdleCallback"];
  };
  let idle: number | undefined;
  const timer = window.setTimeout(() => {
    const run = () => void load().catch(() => {});
    idle = w.requestIdleCallback ? w.requestIdleCallback(run, { timeout: 4000 }) : window.setTimeout(run, 0);
  }, delay);
  return () => {
    window.clearTimeout(timer);
    if (idle === undefined) return;
    if (w.cancelIdleCallback) w.cancelIdleCallback(idle);
    else window.clearTimeout(idle);
  };
}
