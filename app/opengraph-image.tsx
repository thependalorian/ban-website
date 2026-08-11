import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Blockchain Association of Namibia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Branded Open Graph card: BAN Blue on charcoal, matching the design system.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#0c0d15",
          backgroundImage: "linear-gradient(120deg, #0c0d15 55%, #1E1EF5 160%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 28,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "#9b9bff",
          }}
        >
          <div style={{ width: 18, height: 18, backgroundColor: "#1E1EF5" }} />
          National non-profit
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, maxWidth: 980 }}>
            Blockchain Association of Namibia
          </div>
          <div style={{ fontSize: 32, color: "rgba(255,255,255,0.72)", maxWidth: 900 }}>
            Building Namibia&rsquo;s blockchain future, responsibly.
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "rgba(255,255,255,0.55)" }}>
          banamibia.org
        </div>
      </div>
    ),
    size,
  );
}
