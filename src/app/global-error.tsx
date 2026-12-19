"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html>
      <body>
        <div style={{ padding: 40, textAlign: "center", fontFamily: "system-ui" }}>
          <h1 style={{ fontWeight: 800 }}>Something went wrong</h1>
          <p style={{ color: "#64748b" }}>{error?.message || "An unexpected error occurred."}</p>
          <button onClick={() => reset()} style={{ marginTop: 16, padding: "10px 20px", background: "#f97316", color: "#fff", border: 0, borderRadius: 8, fontWeight: 700 }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}