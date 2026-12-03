import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Camera Rental in Gadag, Karnataka | AUREVIA Premium Rentals";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "space-between",
          backgroundColor: "#070707",
          backgroundImage:
            "radial-gradient(circle at 80% 20%, rgba(216, 179, 106, 0.15) 0%, transparent 60%)",
          padding: "70px 80px",
          fontFamily: "system-ui, sans-serif",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              border: "2px solid #D8B36A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(216, 179, 106, 0.1)",
              color: "#F5F1E8",
              fontSize: "28px",
              fontWeight: 800,
              fontFamily: "Georgia, serif",
            }}
          >
            A
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontSize: "14px",
                letterSpacing: "0.28em",
                color: "#D8B36A",
                textTransform: "uppercase",
                fontFamily: "monospace",
                fontWeight: 600,
              }}
            >
              GADAG STUDIO VAULT • KARNATAKA
            </span>
            <span
              style={{
                fontSize: "26px",
                fontWeight: 700,
                color: "#F5F1E8",
                letterSpacing: "0.06em",
              }}
            >
              AUREVIA PREMIUM RENTALS
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "920px" }}>
          <h1
            style={{
              fontSize: "62px",
              fontWeight: 300,
              color: "#FFFFFF",
              lineHeight: 1.1,
              margin: 0,
              fontFamily: "Georgia, serif",
            }}
          >
            Camera &amp; Cinema{" "}
            <span style={{ color: "#D8B36A", fontStyle: "italic", fontWeight: 400 }}>
              Equipment Rentals
            </span>
          </h1>
          <p
            style={{
              fontSize: "22px",
              color: "#9E9E9E",
              lineHeight: 1.5,
              margin: 0,
              fontWeight: 300,
            }}
          >
            Rent calibrated full-frame cameras, lenses, lighting, and stabilizers in Gadag with Hubballi, Dharwad, Belagavi &amp; Bengaluru dispatch.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "36px",
            paddingTop: "24px",
            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#10B981" }} />
            <span style={{ color: "#F5F1E8", fontSize: "16px", fontWeight: 500, fontFamily: "monospace" }}>
              Inspected &amp; Calibrated Gear
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#D8B36A" }} />
            <span style={{ color: "#F5F1E8", fontSize: "16px", fontWeight: 500, fontFamily: "monospace" }}>
              Zero Deposit (KYC-Verified)
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#D8B36A" }} />
            <span style={{ color: "#F5F1E8", fontSize: "16px", fontWeight: 500, fontFamily: "monospace" }}>
              Pelican Flight Casing
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
