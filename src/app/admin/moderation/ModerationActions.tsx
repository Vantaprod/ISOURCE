"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Loader2 } from "lucide-react";
import { approveProduct, rejectProduct } from "./actions";

export function ModerationActions({ productId, vendorId }: { productId: string, vendorId: string }) {
  const router = useRouter();
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  const handleApprove = async () => {
    setIsApproving(true);
    const res = await approveProduct(productId, vendorId);
    setIsApproving(false);
    if (res.success) router.refresh();
  };

  const handleReject = async () => {
    if (!confirm("Are you sure you want to reject this product?")) return;
    setIsRejecting(true);
    const res = await rejectProduct(productId, vendorId);
    setIsRejecting(false);
    if (res.success) router.refresh();
  };

  return (
    <div className="flex items-center gap-2">
      <button 
        onClick={handleApprove}
        disabled={isApproving || isRejecting}
        className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
      >
        {isApproving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
        Approve
      </button>
      <button 
        onClick={handleReject}
        disabled={isApproving || isRejecting}
        className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
      >
        {isRejecting ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
        Reject
      </button>
    </div>
  );
}