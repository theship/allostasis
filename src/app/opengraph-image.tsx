import { ImageResponse } from "next/og";
import { markDataUri } from "./og-mark";

// On-brand static OG template applied site-wide (also used as the Twitter image
// fallback). Per-route variants can be added later; spec §6 permits one template.
// NOTE: uses ImageResponse's built-in font rather than the site display face —
// good enough for the card.
// TODO(agent, P3): render the OG card in Fraunces if a branded face is wanted.

export const alt =
  "Allostasis — an agent with a vision performs better";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          backgroundColor: "#0d0c0a",
          padding: "80px",
          backgroundImage:
            "radial-gradient(60% 60% at 18% 0%, rgba(192,68,92,0.18), transparent 70%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <img src={markDataUri} width={72} height={72} alt="" />
          <span
            style={{
              fontSize: 40,
              fontWeight: 600,
              color: "#ece6da",
              letterSpacing: "-0.02em",
            }}
          >
            Allostasis
          </span>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 64,
            fontWeight: 600,
            lineHeight: 1.1,
            color: "#ece6da",
            letterSpacing: "-0.03em",
            maxWidth: 980,
          }}
        >
          An agent with a vision performs better
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 28,
            color: "#bcb2a0",
            maxWidth: 900,
          }}
        >
          Where your data objects don&apos;t carry your vision, agents guess.
          We find the vision gap and close it.
        </div>
      </div>
    ),
    { ...size }
  );
}
