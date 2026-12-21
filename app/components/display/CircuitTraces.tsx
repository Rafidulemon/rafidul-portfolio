/**
 * Circuit-board traces in the top corners of the page, with light pulses travelling along
 * them. Pure SVG + CSS (no JavaScript); hidden on small screens and frozen for people who
 * prefer reduced motion.
 */
const TRACES: { d: string; end: [number, number]; dur: number; delay: number }[] = [
  { d: "M440 36 H318 L296 58 H206", end: [206, 58], dur: 4.2, delay: 0 },
  { d: "M440 84 H344 L314 114 H246 L224 136 H150", end: [150, 136], dur: 5.4, delay: 1.3 },
  { d: "M440 132 H372 L350 154 V196 L328 218 H268", end: [268, 218], dur: 4.8, delay: 2.6 },
  { d: "M392 0 V28 L370 50 H334", end: [334, 50], dur: 3.6, delay: 0.7 },
  { d: "M440 178 H404 L384 198 V252", end: [384, 252], dur: 4.4, delay: 3.4 },
  { d: "M286 0 V12 L270 28 H230 L214 44 V76", end: [214, 76], dur: 5, delay: 2 },
];

function Board({ flip = false, className = "" }: { flip?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 440 260"
      fill="none"
      aria-hidden
      className={`h-[260px] w-[440px] ${flip ? "-scale-x-100" : ""} ${className}`}
      style={{
        // Fade out toward the middle of the page so the traces never sit under text.
        maskImage: "linear-gradient(to left, black 35%, transparent 95%)",
        WebkitMaskImage: "linear-gradient(to left, black 35%, transparent 95%)",
      }}
    >
      {TRACES.map((t, i) => (
        <g key={i}>
          <path d={t.d} stroke="currentColor" strokeOpacity={0.35} strokeWidth={1.25} />
          <circle cx={t.end[0]} cy={t.end[1]} r={3.2} stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.25} />
          {/* The travelling light: a short dash moving along the trace. */}
          <path
            d={t.d}
            pathLength={100}
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className="circuit-pulse"
            style={{ animationDuration: `${t.dur}s`, animationDelay: `${t.delay + (flip ? 1.1 : 0)}s` }}
          />
        </g>
      ))}
    </svg>
  );
}

export default function CircuitTraces() {
  return (
    // Starts below the header. The left board only appears on wide screens, where it sits in the
    // empty margin instead of behind the headline.
    <div className="absolute inset-x-0 top-24 hidden justify-between text-cyan-600/60 dark:text-cyan-300/50 md:flex">
      <Board flip className="invisible min-[1400px]:visible" />
      <Board />
    </div>
  );
}
