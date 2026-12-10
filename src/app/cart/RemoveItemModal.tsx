"use client";

import { X, Heart, Trash2 } from "lucide-react";
import Image from "next/image";

export function RemoveItemModal({ 
  isOpen, 
  onClose, 
  onRemove, 
  onSaveToWishlist, 
  product 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onRemove: () => void; 
  onSaveToWishlist: () => void; 
  product: any;
}) {
  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-4 border-b border-slate-100">
          <h3 className="font-bold text-lg text-slate-900">Remove Item?</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="p-6 flex gap-4 items-center">
          <div className="relative w-20 h-20 bg-slate-100 rounded-lg overflow-hidden shrink-0">
             <Image 
               src={(product.images[0] as any)?.url || product.images[0] || "/images/placeholder.svg"} 
               alt={product.name} 
               fill 
               className="object-cover" 
               unoptimized
             />
          </div>
          <div>
            <p className="font-bold text-slate-900 line-clamp-2">{product.name}</p>
            <p className="text-sm text-slate-500 mt-1">Are you sure you want to remove this?</p>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col gap-3">
          <button 
            onClick={onSaveToWishlist}
            className="w-full flex items-center justify-center gap-2 py-3 bg-[#f97316] text-white rounded-xl font-bold hover:bg-orange-600 transition-colors"
          >
            <Heart className="h-5 w-5" /> Move to Wishlist
          </button>
          <button 
            onClick={onRemove}
            className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-red-200 text-red-600 rounded-xl font-bold hover:bg-red-50 transition-colors"
          >
            <Trash2 className="h-5 w-5" /> Remove Permanently
          </button>
        </div>
      </div>
    </div>
  );
}