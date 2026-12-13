import * as React from "react";

interface ProductModerationEmailProps {
  sellerName: string;
  productName: string;
  sku: string;
  status: "APPROVED" | "PENDING";
  issues: string[];
  actionUrl: string;
  actionLabel: string;
}

export default function ProductModerationEmail({
  sellerName,
  productName,
  sku,
  status,
  issues,
  actionUrl,
  actionLabel,
}: ProductModerationEmailProps) {
  const isApproved = status === "APPROVED";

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
        <span style={{ fontWeight: 800, fontSize: 22, color: "#f97316" }}>
          {" "}
          Seller
        </span>
      </div>

      <h2
        style={{
          color: isApproved ? "#059669" : "#d97706",
          margin: "0 0 12px",
          fontSize: 20,
        }}
      >
        {isApproved ? "✅ Product Approved" : "⏳ Product Under Review"}
      </h2>

      <p style={{ lineHeight: 1.6, margin: "0 0 12px" }}>
        Hi {sellerName},
      </p>

      {isApproved ? (
        <p style={{ lineHeight: 1.6, margin: "0 0 16px" }}>
          Great news! Your product <strong>{productName}</strong> (SKU:{" "}
          <code style={{ background: "#f1f5f9", padding: "2px 6px", borderRadius: 4 }}>
            {sku}
          </code>
          ) passed our automated checks and is now live on Isource.
        </p>
      ) : (
        <>
          <p style={{ lineHeight: 1.6, margin: "0 0 12px" }}>
            Your product <strong>{productName}</strong> (SKU:{" "}
            <code style={{ background: "#f1f5f9", padding: "2px 6px", borderRadius: 4 }}>
              {sku}
            </code>
            ) was saved but needs attention before it can go live:
          </p>
          <ul
            style={{
              background: "#fef3c7",
              border: "1px solid #fde68a",
              padding: "16px 16px 16px 32px",
              borderRadius: 8,
              lineHeight: 1.7,
              margin: "0 0 16px",
              color: "#78350f",
            }}
          >
            {issues.map((issue, i) => (
              <li key={i}>{issue}</li>
            ))}
          </ul>
          <p style={{ lineHeight: 1.6, margin: "0 0 16px" }}>
            Please update the product to fix these issues. Once saved, it will be
            automatically re-checked.
          </p>
        </>
      )}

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

      <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "24px 0" }} />

      <p style={{ color: "#64748b", fontSize: 13, lineHeight: 1.6, margin: 0 }}>
        — The Isource Team
        <br />
        This is an automated message. Please do not reply.
      </p>
    </div>
  );
}