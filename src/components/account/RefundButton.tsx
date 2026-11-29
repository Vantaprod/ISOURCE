"use client";

import { useState } from "react";
import { requestRefund } from "@/app/actions/refunds";
import { AlertCircle } from "lucide-react";

export function RefundButton({ vendorOrderId, status }: { vendorOrderId: string, status: string }) {
  const [loading, setLoading] = useState(false);

  // Don't show if already disputed or completed/refunded
  if (status === "DISPUTED" || status === "CANCELLED" || status === "REFUNDED") return null;

  async function handleRefund() {
    const reason = prompt("Please describe the issue with this order (e.g., damaged item, not delivered):");
    if (!reason || reason.trim().length < 5) {
      alert("Please provide a valid reason.");
      return;
    }

    setLoading(true);
    try {
      const res = await requestRefund(vendorOrderId, reason);
      if (res.success) {
        alert("Refund request submitted successfully. The vendor's funds have been frozen pending Admin review.");
        window.location.reload();
      } else {
        alert(res.error || "Failed to submit refund.");
      }
    } catch (error) {
      alert("An error occurred while submitting the refund request.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button 
      onClick={handleRefund} 
      disabled={loading}
      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
    >
      <AlertCircle size={14} /> {loading ? "Submitting..." : "Report an Issue / Request Refund"}
    </button>
  );
}