import * as React from "react";

interface SellerAlertEmailProps {
  sellerName: string;
  storeName?: string;
  subject: string;
  message: string;
  actionUrl: string;
  actionLabel?: string;
  badge?: string;
}

export default function SellerAlertEmail({
  sellerName,
  storeName,
  subject,
  message,
  actionUrl,
  actionLabel = "Open Dashboard",
  badge = "Seller",
}: SellerAlertEmailProps) {
  return (
    <div
      style={{
        fontFamily:
          "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
        maxWidth: 600,
        margin: "0 auto",
        padding: 24,
        color: "#0f172a",
        background: "#ffffff",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <span
          style={{
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: "-0.02em",
            color: "#0f172a",
          }}
        >
          Isource
        </span>
        {badge ? (
          <span style={{ fontWeight: 800, fontSize: 22, color: "#f97316" }}>
            {" "}
            {badge}
          </span>
        ) : null}
      </div>

      <h2 style={{ color: "#0f172a", margin: "0 0 12px", fontSize: 20 }}>
        {subject}
      </h2>

      <p style={{ lineHeight: 1.6, margin: "0 0 12px" }}>
        Hi {sellerName},
      </p>

      <div
        style={{
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: 8,
          padding: 16,
          lineHeight: 1.7,
          whiteSpace: "pre-line",
          margin: "0 0 20px",
          color: "#334155",
        }}
      >
        {message}
      </div>

      <div style={{ margin: "24px 0", textAlign: "center" }}>
        <a
          href={actionUrl}
          style={{
            background: "#f97316",
            color: "#ffffff",
            padding: "12px 24px",
            borderRadius: 8,
            textDecoration: "none",
            display: "inline-block",
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          {actionLabel}
        </a>
      </div>

      <hr
        style={{
          border: "none",
          borderTop: "1px solid #e2e8f0",
          margin: "24px 0",
        }}
      />

      <p
        style={{
          color: "#64748b",
          fontSize: 13,
          lineHeight: 1.6,
          margin: 0,
        }}
      >
        — The Isource Team
        {storeName ? (
          <>
            <br />
            Store: {storeName}
          </>
        ) : null}
      </p>
    </div>
  );
}