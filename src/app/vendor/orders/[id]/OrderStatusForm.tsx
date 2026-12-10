"use client";

import { useState } from "react";
import { updateVendorOrderStatus } from "@/app/actions/vendor-orders";

export function OrderStatusForm({ vendorOrderId, currentStatus, currentTracking }: { vendorOrderId: string, currentStatus: string, currentTracking: string }) {
  const [status, setStatus] = useState(currentStatus);
  const [tracking, setTracking] = useState(currentTracking);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const res = await updateVendorOrderStatus({
      vendorOrderId,
      status: status as any,
      trackingNumber: tracking
    });

    if (res.error) {
      setMessage(`❌ ${res.error}`);
    } else {
      setMessage("✅ Order updated successfully!");
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {message && <div className={`p-3 text-sm rounded-lg ${message.includes("✅") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{message}</div>}
      
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1">Order Status</label>
        <select 
          value={status} 
          onChange={(e) => setStatus(e.target.value)}
          className="w-full border border-slate-300 rounded-lg p-2.5 bg-white focus:ring-2 focus:ring-[#f97316] focus:outline-none"
        >
          <option value="PENDING">Pending Payment</option>
          <option value="PROCESSING">Processing (Paid)</option>
          <option value="SHIPPED">Shipped</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1">Tracking Number</label>
        <input 
          type="text" 
          value={tracking}
          onChange={(e) => setTracking(e.target.value)}
          placeholder="e.g. GIG-12345678"
          className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-[#f97316] focus:outline-none"
        />
      </div>

      <button type="submit" disabled={loading} className="w-full bg-[#f97316] text-white px-4 py-2.5 rounded-lg font-bold hover:bg-orange-600 disabled:opacity-50 transition-colors">
        {loading ? "Saving..." : "Update Order"}
      </button>
    </form>
  );
}