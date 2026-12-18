import { ImageResponse } from "next/og";

export const alt = "Tikreels. Reaction videos for marketing a SaaS, a website, or an app.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#0B0C0E",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          color: "#F5F6F7",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 14,
              background: "#E7B66F",
              color: "#1A1408",
              fontSize: 34,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginRight: 20,
            }}
          >
            ▶
          </div>
          <div style={{ fontSize: 72, fontWeight: 700 }}>Tikreels</div>
        </div>
        <div style={{ marginTop: 28, fontSize: 32, color: "#A4A9B1", maxWidth: 860 }}>
          Marketing videos for SaaS and app builders working toward $20k MRR.
        </div>
      </div>
    ),
    { ...size },
  );
}
