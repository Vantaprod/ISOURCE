"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatNairaShort } from "@/lib/format";

export function RecentlyRemovedCarousel({ items }: { items: any[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart(); // Assuming you have this in your context

  if (!items || items.length === 0) return null;

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { current } = scrollRef;
      const scrollAmount = direction === "left" ? -300 : 300;
      current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <div className="mt-12 pt-8 border-t border-slate-200">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">You might still want these</h2>
          <p className="text-sm text-slate-500 mt-1">Items you removed or saved for later.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => scroll("left")} className="p-2 border border-slate-200 rounded-full hover:bg-slate-50 text-slate-600">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={() => scroll("right")} className="p-2 border border-slate-200 rounded-full hover:bg-slate-50 text-slate-600">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div 
        ref={scrollRef} 
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {items.map((product) => (
          <div key={product.id} className="min-w-[200px] max-w-[200px] snap-start bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm group">
            <Link href={`/product/${product.slug}`} className="block relative aspect-square bg-slate-100">
               <Image 
                 src={(product.images[0] as any)?.url || product.images[0] || "/images/placeholder.svg"} 
                 alt={product.name} 
                 fill 
                 className="object-cover group-hover:scale-105 transition-transform" 
                 unoptimized
               />
            </Link>
            <div className="p-3">
              <Link href={`/product/${product.slug}`} className="text-sm font-bold text-slate-900 line-clamp-2 hover:text-[#f97316]">
                {product.name}
              </Link>
              <p className="text-sm font-extrabold text-[#f97316] mt-2">{formatNairaShort(product.priceKobo)}</p>
              <button 
                onClick={() => addToCart({ productId: product.id, qty: 1 })} // Adjust based on your CartContext signature
                className="mt-3 w-full py-1.5 flex items-center justify-center gap-2 bg-slate-100 text-slate-700 hover:bg-[#f97316] hover:text-white rounded-lg text-xs font-bold transition-colors"
              >
                <ShoppingCart className="h-3 w-3" /> Re-add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}