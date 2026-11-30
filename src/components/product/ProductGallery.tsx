"use client";

import { useState } from "react";

export function ProductGallery({ images, productName }: { images: any[], productName: string }) {
  // Ensure we always have an array of strings
  const imageList = images && images.length > 0 
    ? images.map(img => typeof img === 'string' ? img : img?.url || "/images/placeholder.svg")
    : ["/images/placeholder.svg"];
  
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="space-y-4">
      {/* Main Image - Using standard <img> to completely bypass Next.js caching */}
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
        <img 
          key={activeIndex} // Forces React to create a new DOM element, instantly showing the new image
          src={imageList[activeIndex]} 
          alt={productName} 
          className="w-full h-full object-contain animate-in fade-in duration-200" 
        />
      </div>

      {/* Thumbnails */}
      {imageList.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {imageList.map((imgUrl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                activeIndex === idx ? "border-[#f97316]" : "border-transparent hover:border-slate-300 opacity-70 hover:opacity-100"
              }`}
            >
              <img src={imgUrl} alt={`thumb-${idx}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}