import * as React from "react";

export default function OtpVerificationEmail({
  name,
  code,
  expiresInMinutes = 10,
}: {
  name: string;
  code: string;
  expiresInMinutes?: number;
}) {
  return (
    <div
      style={{
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
        maxWidth: 600,
        margin: "0 auto",
        padding: 24,
        color: "#0f172a",
        background: "#ffffff",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <span style={{ fontWeight: 800, fontSize: 22, color: "#0f172a" }}>Isource</span>
      </div>

      <h2 style={{ color: "#0f172a", margin: "0 0 12px", fontSize: 20 }}>
        Verify your Isource account
      </h2>

      <p style={{ lineHeight: 1.6, margin: "0 0 12px" }}>Hi {name || "there"},</p>

      <p style={{ lineHeight: 1.6, margin: "0 0 16px" }}>
        Use this code to verify your account. It expires in {expiresInMinutes} minutes.
      </p>

      <div
        style={{
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: 8,
          padding: 20,
          textAlign: "center",
          margin: "0 0 20px",
        }}
      >
        <span
          style={{
            fontSize: 32,
            fontWeight: 800,
            letterSpacing: 6,
            color: "#f97316",
          }}
        >
          {code}
        </span>
      </div>

      <p style={{ color: "#64748b", fontSize: 13, lineHeight: 1.6, margin: 0 }}>
        Do not share this code with anyone. If you did not request this, ignore this email.
        <br />
        — The Isource Team
      </p>
    </div>
  );
}