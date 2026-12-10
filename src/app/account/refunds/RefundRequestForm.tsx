"use client";

import { useState } from "react";
import { requestRefund } from "@/app/actions/refunds";
import { Loader2 } from "lucide-react";

export function RefundRequestForm({ orderId, maxAmountKobo }: { orderId: string, maxAmountKobo: number }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [reason, setReason] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const formData = new FormData();
    formData.append("orderId", orderId);
    formData.append("reason", reason);
    formData.append("amountKobo", maxAmountKobo.toString());

    const res = await requestRefund(null, formData);

    if (res?.error) {
      setMessage(`❌ ${res.error}`);
      setLoading(false);
    } else {
      setMessage("✅ Refund request submitted successfully!");
      setTimeout(() => window.location.reload(), 2000);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 border-t border-slate-200 pt-4">
      {message && <div className={`p-3 mb-3 text-sm rounded-lg ${message.includes("✅") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{message}</div>}
      
      <div className="flex flex-col sm:flex-row gap-3">
        <input 
          type="text" 
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for refund (e.g. Damaged item)" 
          required
          className="flex-1 border border-slate-300 rounded-lg p-2 text-sm focus:ring-[#f97316] focus:outline-none" 
        />
        <button type="submit" disabled={loading} className="bg-slate-900 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 disabled:opacity-50 flex items-center justify-center gap-2">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Request Refund
        </button>
      </div>
    </form>
  );
}