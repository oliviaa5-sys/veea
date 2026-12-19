import { ImageResponse } from "next/og";
import { ICON_SVG, NETWORK_SVG, svgDataUri } from "@/lib/site";

// The picture shown when a link to the site is shared (WhatsApp, X, LinkedIn, Slack, iMessage…).
export const alt = "VEEA — Human intelligence for better AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "radial-gradient(circle at 78% 50%, #2a2160 0%, #101329 55%)",
          color: "white",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 0 64px 72px", width: 700 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={svgDataUri(ICON_SVG)} width={64} height={64} alt="" />
            <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: -3, display: "flex" }}>
              VEEA<span style={{ color: "#8a73ff" }}>.</span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#b9a9ff", fontSize: 20, fontWeight: 700, letterSpacing: 3 }}>
              <div style={{ width: 10, height: 10, borderRadius: 5, background: "#b9a9ff" }} />
              HUMAN-POWERED AI DATA SERVICES
            </div>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2.5 }}>
              <span>Better AI begins with</span>
              <span style={{ color: "#b9a9ff" }}>better human intelligence.</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: 14, fontSize: 20, color: "#c9c5df" }}>
            {["LLM evaluation", "Annotation", "Expert reasoning", "QA"].map((t) => (
              <div key={t} style={{ display: "flex", padding: "8px 16px", borderRadius: 999, border: "1px solid #4b4675" }}>
                {t}
              </div>
            ))}
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={svgDataUri(NETWORK_SVG)} width={560} height={560} alt="" style={{ position: "absolute", right: 10, top: 35 }} />
      </div>
    ),
    size,
  );
}
