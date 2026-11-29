"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MoreHorizontal, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import { deleteProduct, toggleProductStatus } from "@/app/actions/vendor";

export function ProductActions({ productId, status }: { productId: string, status: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this product? This cannot be undone.")) return;
    setIsPending(true);
    await deleteProduct(productId);
    setIsPending(false);
    router.refresh();
  };

  const handleToggle = async () => {
    setIsPending(true);
    const res = await toggleProductStatus(productId, status);
    setIsPending(false);
    setIsOpen(false);
    if (res.success) {
      router.refresh();
    }
  };

  const isLive = status === "APPROVED" || status === "ACTIVE";

  return (
    <div className="relative inline-block text-left">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        disabled={isPending}
        className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors focus:outline-none focus:ring-0"
      >
        <MoreHorizontal className="h-5 w-5" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 z-20 py-1">
            <Link 
              href={`/vendor/products/${productId}/edit`}
              className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              <Edit className="h-4 w-4" /> Edit Product
            </Link>
            
            <button 
              onClick={handleToggle}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              {isLive ? (
                <><EyeOff className="h-4 w-4" /> Unpublish</>
              ) : (
                <><Eye className="h-4 w-4" /> Publish</>
              )}
            </button>
            
            <div className="h-px bg-slate-100 my-1"></div>
            
            <button 
              onClick={handleDelete}
              disabled={isPending}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}