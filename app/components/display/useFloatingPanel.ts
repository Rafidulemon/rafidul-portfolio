"use client";

import { type CSSProperties, type PointerEvent as ReactPointerEvent, type RefObject, useCallback, useEffect, useRef, useState } from "react";

/**
 * Lets a fixed panel be dragged (by a handle) and resized (from its edges and corners) on
 * desktop. The size and position are remembered in localStorage; `reset` returns the panel to
 * its default docked place. Phones keep the full-screen layout.
 */
export type ResizeDir = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
type Rect = { x: number; y: number; w: number; h: number };

const KEY = "chatPanelRect";
const MIN_W = 340;
const MIN_H = 420;
const MARGIN = 8;
const DESKTOP = "(min-width: 768px)";

const isRect = (v: unknown): v is Rect =>
  !!v && typeof v === "object" && ["x", "y", "w", "h"].every((k) => Number.isFinite((v as Record<string, unknown>)[k]));

function clamp(r: Rect): Rect {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(Math.max(r.w, MIN_W), vw - 2 * MARGIN);
  const h = Math.min(Math.max(r.h, MIN_H), vh - 2 * MARGIN);
  return {
    w,
    h,
    x: Math.min(Math.max(r.x, MARGIN), vw - w - MARGIN),
    y: Math.min(Math.max(r.y, MARGIN), vh - h - MARGIN),
  };
}

export function useFloatingPanel(panelRef: RefObject<HTMLElement>) {
  const [rect, setRect] = useState<Rect | null>(null);
  const [desktop, setDesktop] = useState(false);
  const [active, setActive] = useState<"move" | ResizeDir | null>(null);
  const rectRef = useRef<Rect | null>(null);
  rectRef.current = rect;

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (isRect(saved)) setRect(clamp(saved));
    } catch {
      // ignore bad storage
    }
    // Keep the panel inside the window when the window shrinks.
    const onResize = () => setRect((r) => (r ? clamp(r) : r));
    window.addEventListener("resize", onResize);
    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const save = (r: Rect | null) => {
    try {
      if (r) localStorage.setItem(KEY, JSON.stringify(r));
      else localStorage.removeItem(KEY);
    } catch {
      // storage blocked
    }
  };

  const begin = useCallback(
    (e: ReactPointerEvent<HTMLElement>, mode: "move" | ResizeDir) => {
      if (!desktop || e.button !== 0) return;
      if (mode === "move" && (e.target as HTMLElement).closest("button, a, input, textarea")) return;
      const el = panelRef.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const start: Rect = rectRef.current ?? { x: box.left, y: box.top, w: box.width, h: box.height };
      const sx = e.clientX;
      const sy = e.clientY;
      const handle = e.currentTarget;
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      setActive(mode);
      const prevSelect = document.body.style.userSelect;
      document.body.style.userSelect = "none";
      let latest = start;

      const move = (ev: PointerEvent) => {
        const dx = ev.clientX - sx;
        const dy = ev.clientY - sy;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        let { x, y, w, h } = start;
        if (mode === "move") {
          x += dx;
          y += dy;
        } else {
          // Left/top edges move while the opposite edge stays put.
          if (mode.includes("w")) {
            const right = start.x + start.w;
            x = Math.min(Math.max(MARGIN, start.x + dx), right - MIN_W);
            w = right - x;
          }
          if (mode.includes("n")) {
            const bottom = start.y + start.h;
            y = Math.min(Math.max(MARGIN, start.y + dy), bottom - MIN_H);
            h = bottom - y;
          }
          if (mode.includes("e")) w = Math.max(MIN_W, Math.min(start.w + dx, vw - MARGIN - start.x));
          if (mode.includes("s")) h = Math.max(MIN_H, Math.min(start.h + dy, vh - MARGIN - start.y));
        }
        latest = clamp({ x, y, w, h });
        setRect(latest);
      };
      const end = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", end);
        handle.removeEventListener("pointercancel", end);
        document.body.style.userSelect = prevSelect;
        setActive(null);
        // A click without movement shouldn't pin the panel.
        if (latest !== start) save(latest);
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", end);
      handle.addEventListener("pointercancel", end);
    },
    [desktop, panelRef]
  );

  const reset = useCallback(() => {
    setRect(null);
    save(null);
  }, []);

  const style: CSSProperties | undefined =
    desktop && rect
      ? { left: rect.x, top: rect.y, width: rect.w, height: rect.h, right: "auto", bottom: "auto" }
      : undefined;

  return { style, desktop, moved: desktop && !!rect, active, begin, reset };
}
