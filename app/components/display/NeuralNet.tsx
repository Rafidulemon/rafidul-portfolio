"use client";

import { useEffect, useRef } from "react";

/**
 * Ambient "neural network" behind the site: nodes drift, nearby nodes link up, and signals
 * fire along the links (sometimes passing on to the next node, like neurons firing). Lines
 * reach toward the mouse on desktop. Subtle by design so text stays easy to read.
 *
 * Cheap to run: one fixed canvas the size of the viewport, at most ~70 nodes, paused while
 * the tab is hidden, and a single still frame for people who prefer reduced motion.
 */
type Node = { x: number; y: number; vx: number; vy: number; r: number; hub: boolean };
type Pulse = { from: number; to: number; t: number; speed: number; hops: number };

const MAX_PULSES = 7;

export default function NeuralNet() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    let dark = root.classList.contains("dark");
    let w = 0;
    let h = 0;
    let nodes: Node[] = [];
    let pulses: Pulse[] = [];
    let raf = 0;
    let last = 0;
    const mouse = { x: -1e4, y: -1e4 };

    const rgba = (a: number) => (dark ? `rgba(34,211,238,${a})` : `rgba(13,148,136,${a})`);
    const linkDist = () => Math.min(160, Math.max(110, w / 9));

    const seed = () => {
      const count = Math.round(Math.min(70, Math.max(18, (w * h) / 21000)));
      nodes = Array.from({ length: count }, () => {
        const hub = Math.random() < 0.12;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          r: hub ? 2.4 : 1.2 + Math.random() * 0.9,
          hub,
        };
      });
      pulses = [];
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (reduce.matches) draw(0);
    };

    const draw = (time: number) => {
      const dt = last ? Math.min(50, time - last) / 16.67 : 1;
      last = time;
      const moving = !reduce.matches;
      const link = linkDist();
      ctx.clearRect(0, 0, w, h);

      if (moving) {
        for (const n of nodes) {
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          // Wrap around the edges so the field never empties out.
          if (n.x < -30) n.x = w + 30;
          else if (n.x > w + 30) n.x = -30;
          if (n.y < -30) n.y = h + 30;
          else if (n.y > h + 30) n.y = -30;
        }
      }

      // Links between nearby nodes (also the paths signals can travel).
      const neighbours: number[][] = nodes.map(() => []);
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < link) {
            ctx.strokeStyle = rgba((1 - d / link) * (dark ? 0.2 : 0.14));
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
            neighbours[i].push(j);
            neighbours[j].push(i);
          }
        }
      }

      // The network "pays attention" to the pointer.
      if (mouse.x > -1e3) {
        for (const n of nodes) {
          const d = Math.hypot(mouse.x - n.x, mouse.y - n.y);
          if (d < 190) {
            ctx.strokeStyle = rgba((1 - d / 190) * (dark ? 0.32 : 0.22));
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        if (n.hub) {
          const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 12);
          g.addColorStop(0, rgba(dark ? 0.22 : 0.14));
          g.addColorStop(1, rgba(0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 12, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = rgba(n.hub ? (dark ? 0.75 : 0.5) : dark ? 0.45 : 0.32);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!moving) return;

      // Fire new signals now and then.
      if (pulses.length < MAX_PULSES && Math.random() < 0.035 * dt) {
        const from = Math.floor(Math.random() * nodes.length);
        const options = neighbours[from];
        if (options.length) {
          const to = options[Math.floor(Math.random() * options.length)];
          pulses.push({ from, to, t: 0, speed: 0.012 + Math.random() * 0.012, hops: 0 });
        }
      }

      const next: Pulse[] = [];
      for (const p of pulses) {
        p.t += p.speed * dt;
        const a = nodes[p.from];
        const b = nodes[p.to];
        if (!a || !b) continue;
        if (p.t >= 1) {
          // Arrived: sometimes the signal carries on to another neighbour.
          const onward = neighbours[p.to].filter((k) => k !== p.from);
          if (p.hops < 4 && onward.length && Math.random() < 0.65) {
            next.push({ from: p.to, to: onward[Math.floor(Math.random() * onward.length)], t: 0, speed: p.speed, hops: p.hops + 1 });
          }
          continue;
        }
        const x = a.x + (b.x - a.x) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
        g.addColorStop(0, rgba(dark ? 0.95 : 0.7));
        g.addColorStop(0.35, rgba(dark ? 0.35 : 0.25));
        g.addColorStop(1, rgba(0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        next.push(p);
      }
      pulses = next.slice(0, MAX_PULSES);
    };

    const loop = (time: number) => {
      draw(time);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (reduce.matches) draw(0);
      else raf = requestAnimationFrame(loop);
    };
    const stop = () => cancelAnimationFrame(raf);

    const onVisibility = () => (document.hidden ? stop() : start());
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return; // no stray lines from taps
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -1e4;
      mouse.y = -1e4;
    };
    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    };
    // Re-colour when the theme toggles.
    const themeObserver = new MutationObserver(() => {
      dark = root.classList.contains("dark");
      if (reduce.matches) draw(0);
    });

    resize();
    start();
    themeObserver.observe(root, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", start);

    return () => {
      stop();
      clearTimeout(resizeTimer);
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 h-full w-full" />;
}
