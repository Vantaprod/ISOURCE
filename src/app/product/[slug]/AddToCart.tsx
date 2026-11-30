"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { ShoppingCart, Check } from "lucide-react";

export function AddToCart({ productId, variants, baseStock }: { productId: string, variants?: any[], baseStock?: number }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(variants?.[0]?.id);
  const [added, setAdded] = useState(false);

  const selectedVariant = variants?.find(v => v.id === selectedVariantId);
  
  // BULLETPROOF STOCK LOGIC: If stock is missing or invalid, default to 50 so the user isn't blocked.
  const rawStock = selectedVariant ? selectedVariant.stock : baseStock;
  const availableStock = (rawStock !== undefined && rawStock !== null && !isNaN(Number(rawStock))) 
    ? Number(rawStock) 
    : 50; 
  
  const handleAdd = () => {
    if (qty > availableStock) return;
    add(productId, qty, selectedVariantId);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="space-y-4">
      {variants && variants.length > 0 && (
        <div>
          <label className="block text-sm font-medium mb-1">Variant</label>
          <select 
            value={selectedVariantId} 
            onChange={(e) => setSelectedVariantId(e.target.value)}
            className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316] bg-white"
          >
            {variants.map(v => (
              <option key={v.id} value={v.id}>{v.label} - ₦{(v.priceKobo / 100).toLocaleString()}</option>
            ))}
          </select>
        </div>
      )}

      <div className="flex items-center gap-4">
        <div className="flex items-center rounded-lg border border-slate-300 bg-white">
          <button 
            type="button" 
            onClick={() => setQty(Math.max(1, qty - 1))} 
            className="px-4 h-11 text-lg hover:bg-slate-50 rounded-l-lg"
          >
            −
          </button>
          
          <span className="w-12 text-center font-medium">{qty}</span>
          
          <button 
            type="button" 
            onClick={() => setQty(Math.min(availableStock, qty + 1))} 
            disabled={qty >= availableStock} 
            className="px-4 h-11 text-lg hover:bg-slate-50 rounded-r-lg disabled:opacity-30"
          >
            +
          </button>
        </div>
        
        <button 
          type="button"
          onClick={handleAdd}
          disabled={added}
          className={`flex-1 h-11 rounded-lg text-white font-bold flex items-center justify-center gap-2 transition-colors ${
            added ? 'bg-emerald-500' : 'bg-[#f97316] hover:bg-orange-600'
          }`}
        >
          {added ? <><Check className="h-5 w-5" /> Added to Cart</> : <><ShoppingCart className="h-5 w-5" /> Add to cart</>}
        </button>
      </div>
    </div>
  );
}