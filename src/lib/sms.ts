export async function sendSms({ to, message }: { to: string; message: string }) {
  const apiKey = process.env.TERMII_API_KEY;
  const sender = process.env.TERMII_SENDER_ID || "Isource";

  if (!apiKey) {
    console.warn("[SMS] TERMII_API_KEY is not set. SMS not sent.", { to, message });
    return { success: false, error: "SMS provider not configured" };
  }

  try {
    const res = await fetch("https://api.termii.com/api/sms/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        to,
        from: sender,
        sms: message,
        type: "plain",
        channel: process.env.TERMII_CHANNEL || "dnd",
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.message || "Termii SMS request failed");
    }

    console.log("[SMS Sent]", to, data);
    return { success: true, data };
  } catch (err) {
    console.error("[SMS Failed]", err);
    return { success: false, error: err };
  }
}