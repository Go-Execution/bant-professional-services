import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt =
  "BNT Professional Services - Business. Notary. Tax. Made Simple. | Rusk, TX";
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
          justifyContent: "space-between",
          backgroundColor: "#0F172A",
          color: "#FFFFFF",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              backgroundColor: "rgba(201, 147, 59, 0.16)",
              border: "1px solid rgba(201, 147, 59, 0.45)",
              borderRadius: "999px",
              padding: "10px 22px",
              color: "#E0AE5C",
              fontSize: "22px",
              fontWeight: 700,
              letterSpacing: "0.06em",
            }}
          >
            BUSINESS • NOTARY • TAX
          </div>
          <div
            style={{
              fontSize: "22px",
              color: "#CBD5E1",
              fontWeight: 600,
            }}
          >
            (430) 244-1818
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "980px",
          }}
        >
          <div
            style={{
              fontSize: "64px",
              fontWeight: 800,
              lineHeight: 1.1,
              color: "#FFFFFF",
            }}
          >
            BNT Professional Services
          </div>
          <div
            style={{
              fontSize: "30px",
              lineHeight: 1.35,
              color: "#E2E8F0",
              fontWeight: 500,
            }}
          >
            Upfront Flat-Rate Tax Preparation, Healthcare Worker Taxes,
            Bookkeeping &amp; 50-State Remote Online Notary
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.15)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#94A3B8",
          }}
        >
          <div>133 N Henderson Street, Rusk, TX 75785</div>
          <div style={{ color: "#E0AE5C", fontWeight: 700 }}>
            Sat, Sun &amp; Mon: 24 Hours • Tue - Fri: 6-9 PM CST
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
