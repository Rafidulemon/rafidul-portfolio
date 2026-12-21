/**
 * 1200×630 share-card layout, rendered per blog post by app/blogs/[slug]/opengraph-image.tsx.
 * The homepage card (app/opengraph-image.jpg) is the same layout with the portrait, pre-rendered.
 */
export const OG_SIZE = { width: 1200, height: 630 };

const TEAL = "#14b8a6";
const CYAN = "#22d3ee";

export function OgCard({
  eyebrow,
  title,
  subtitle,
  footer,
  photo,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  footer: string;
  photo?: string | null;
}) {
  const long = title.length > 60;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "linear-gradient(135deg, #04070d 0%, #0b1222 55%, #062a30 100%)",
        color: "white",
        fontFamily: "sans-serif",
        position: "relative",
      }}
    >
      {/* glow */}
      <div
        style={{
          position: "absolute",
          right: -120,
          top: -120,
          width: 520,
          height: 520,
          borderRadius: 9999,
          display: "flex",
          background: "radial-gradient(circle, rgba(20,184,166,0.35), transparent 70%)",
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          flex: 1,
          position: "relative",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: `linear-gradient(135deg, ${CYAN}, ${TEAL})`,
              fontSize: 34,
              fontWeight: 700,
              color: "#04121a",
            }}
          >
            R
          </div>
          <div style={{ display: "flex", fontSize: 26, color: CYAN, letterSpacing: 4, textTransform: "uppercase" }}>
            {eyebrow}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: photo ? 700 : 1040 }}>
          <div
            style={{
              display: "flex",
              fontSize: long ? 54 : 72,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -1,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div style={{ display: "flex", marginTop: 24, fontSize: 30, lineHeight: 1.35, color: "#cbd5e1" }}>
              {subtitle}
            </div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: "#94a3b8" }}>
          <div style={{ display: "flex", width: 40, height: 4, borderRadius: 4, background: TEAL }} />
          {footer}
        </div>
      </div>

      {photo && (
        <div style={{ display: "flex", alignItems: "flex-end", paddingRight: 56, position: "relative" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered by satori, not the browser */}
          <img src={photo} width={370} height={384} alt="" style={{ objectFit: "contain" }} />
        </div>
      )}
    </div>
  );
}
