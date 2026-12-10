"use client";

import { useState, useMemo } from "react";
import type { ProductWithVendor } from "@/lib/catalog";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatNairaShort } from "@/lib/format";
import { RemoveItemModal } from "./RemoveItemModal";
import { RecentlyRemovedCarousel } from "./RecentlyRemovedCarousel";

export function CartClient({ allProducts }: { allProducts: ProductWithVendor[] }) {
  // Note: You may have an `add` function in your context. If so, you can destructure it here.
  const { lines, ready, setQty, remove } = useCart();

  const [itemToRemove, setItemToRemove] = useState<any>(null);
  const [recentlyRemoved, setRecentlyRemoved] = useState<any[]>([]);

  const detailed = useMemo(() => {
    return lines.flatMap((line) => {
      if (line.bundleId) return []; 
      const product = allProducts.find((p) => p.id === line.productId);
      if (!product) return [{ ...line, isMissing: true }];
      
      const variant = line.variantId ? product.variants?.find((v) => v.id === line.variantId) : undefined;
      const unitKobo = variant?.priceKobo ?? product.priceKobo;
      const stock = variant?.stock ?? product.stock;
      
      return [{ 
        ...line, 
        product, 
        variant, 
        unitKobo, 
        stock, 
        lineTotalKobo: unitKobo * line.qty, 
        isMissing: false 
      }];
    });
  }, [lines, allProducts]);

  const subtotalKobo = detailed.reduce((s, l) => s + (!l.isMissing ? l.lineTotalKobo : 0), 0);

  // --- HANDLERS ---
  const handleRemoveClick = (item: any) => {
    setItemToRemove(item);
  };

  const confirmRemove = () => {
    if (!itemToRemove) return;
    
    // 1. Remove from cart
    remove(itemToRemove.productId!, itemToRemove.variantId);
    
    // 2. Add to recently removed list (if it's a valid product)
    if (itemToRemove.product) {
      setRecentlyRemoved(prev => {
        if (!prev.find(p => p.id === itemToRemove.product.id)) {
          return [itemToRemove.product, ...prev];
        }
        return prev;
      });
    }
    
    // 3. Close modal
    setItemToRemove(null);
  };

  const saveToWishlist = async () => {
    if (!itemToRemove) return;
    
    // TODO: Add your actual wishlist database action here.
    console.log("Saved to wishlist:", itemToRemove.product.name);
    
    // After saving to wishlist, remove it from cart
    confirmRemove();
  };

  // ADDED: Function to handle re-adding items from the carousel
  const handleReAddToCart = (product: any) => {
    // Uses setQty to add 1 (assuming your cart allows adding new items this way)
    setQty(product.id, 1);
    
    // Remove from recently removed list
    setRecentlyRemoved(prev => prev.filter(p => p.id !== product.id));
  };

  if (!ready) return <div className="p-10 text-center text-slate-500">Loading cart...</div>;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      
      {detailed.length === 0 ? (
        <div className="text-center py-20">
          <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
          <p className="text-slate-500 mb-6">Looks like you haven't added anything to your cart yet.</p>
          <Link href="/" className="px-6 py-2 bg-[#f97316] text-white rounded-lg font-bold hover:bg-orange-600">
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <div className="lg:col-span-2 space-y-4">
            <h1 className="text-2xl font-bold mb-4">Shopping Cart</h1>
            <ul className="space-y-4">
              {detailed.map((l, i) => (
                <li key={`${l.productId}-${l.variantId}-${i}`} className={`flex gap-4 p-4 border rounded-lg ${l.isMissing ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200 shadow-sm'}`}>
                  {l.isMissing ? (
                    <div className="flex-1 flex justify-between items-center">
                      <div>
                        <p className="text-red-600 font-bold">Product Unavailable</p>
                        <p className="text-xs text-slate-500 mt-1">This item may have been removed or unapproved.</p>
                      </div>
                      <button type="button" onClick={() => handleRemoveClick(l)} className="text-sm text-red-500 font-medium underline">Remove</button>
                    </div>
                  ) : (
                    <>
                      <Link href={`/product/${l.product.slug}`} className="relative w-24 h-24 bg-slate-100 rounded-md overflow-hidden shrink-0 block group">
                        {l.product.images && l.product.images.length > 0 && l.product.images[0] ? (
                          <Image src={(l.product.images[0] as any)?.url || l.product.images[0] || "/images/placeholder.svg"} alt={l.product.name} fill sizes="96px" className="object-cover group-hover:scale-105 transition-transform" unoptimized />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">No Image</div>
                        )}
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/product/${l.product.slug}`} className="text-sm font-bold text-slate-900 hover:text-[#f97316] line-clamp-2 transition-colors">
                          {l.product.name}
                        </Link>
                        {l.variant && <p className="text-xs text-slate-500 mt-1">{l.variant.label}</p>}
                        <p className="text-sm font-semibold text-[#f97316] mt-2">{formatNairaShort(l.unitKobo)}</p>
                        <div className="mt-3 flex items-center gap-4">
                          <div className="flex items-center rounded border border-slate-300 bg-slate-50">
                            <button type="button" onClick={() => setQty(l.productId!, l.qty - 1, l.variantId)} className="px-3 h-9 text-lg hover:bg-slate-200 transition-colors rounded-l">−</button>
                            <span className="w-10 text-center text-sm font-medium">{l.qty}</span>
                            <button type="button" onClick={() => setQty(l.productId!, Math.min(l.stock, l.qty + 1), l.variantId)} disabled={l.qty >= l.stock} className="px-3 h-9 text-lg hover:bg-slate-200 transition-colors rounded-r disabled:opacity-30">+</button>
                          </div>
                          <button type="button" onClick={() => handleRemoveClick(l)} className="text-xs text-red-500 font-medium hover:underline">Remove</button>
                        </div>
                      </div>
                      <div className="text-sm font-bold text-slate-900 text-right whitespace-nowrap">{formatNairaShort(l.lineTotalKobo)}</div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <aside className="rounded-xl border border-slate-200 p-6 h-fit bg-white shadow-sm">
            <h2 className="font-bold text-lg mb-4">Order summary</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-medium">{formatNairaShort(subtotalKobo)}</dd></div>
              <div className="flex justify-between border-t border-slate-200 pt-3 mt-3 font-bold text-base"><dt>Total</dt><dd className="text-[#f97316]">{formatNairaShort(subtotalKobo)}</dd></div>
            </dl>
            <Link href="/checkout" className="mt-6 block h-11 leading-[44px] text-center rounded-lg bg-[#f97316] text-white text-sm font-bold hover:bg-orange-600 transition-colors">Proceed to checkout</Link>
          </aside>
        </div>
      )}

      {/* ✅ THE CAROUSEL IS NOW PROPERLY WIRED WITH onAddToCart */}
      <RecentlyRemovedCarousel 
        items={recentlyRemoved} 
        onAddToCart={handleReAddToCart} 
      />

      <RemoveItemModal 
        isOpen={!!itemToRemove} 
        product={itemToRemove?.product || itemToRemove} 
        onClose={() => setItemToRemove(null)}
        onRemove={confirmRemove}
        onSaveToWishlist={saveToWishlist}
      />
    </div>
  );
}