"use client";

import { useState, useMemo } from "react";
import type { ProductWithVendor } from "@/lib/catalog";
import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { formatNairaShort } from "@/lib/format";
import { useCart } from "@/context/CartContext";
import { useCampaign } from "@/context/CampaignContext";

export function CartClient({ allProducts }: { allProducts: ProductWithVendor[] }) {
  const { lines, ready, setQty, remove } = useCart();
  const campaign = useCampaign();
  
  const detailed = useMemo(() => {
    return lines.flatMap((line) => {
      const product = allProducts.find((p) => p.id === line.productId);
      if (!product) return [];
      const variant = line.variantId ? product.variants?.find((v) => v.id === line.variantId) : undefined;
      const unitKobo = variant?.priceKobo ?? product.priceKobo;
      const stock = variant?.stock ?? product.stock;
      return [{ 
        key: `${line.productId}::${line.variantId ?? "base"}`, 
        productId: line.productId, 
        variantId: line.variantId, 
        qty: line.qty, 
        product, 
        variantLabel: variant?.label, 
        unitKobo, 
        stock, 
        lineTotalKobo: unitKobo * line.qty 
      }];
    });
  }, [lines, allProducts]);

  const subtotalKobo = detailed.reduce((s, l) => s + l.lineTotalKobo, 0);
  const deliveryKobo = 0; // Placeholder
  const totalKobo = subtotalKobo + deliveryKobo;

  if (!ready) return <div className="p-10 text-center">Loading cart...</div>;
  if (detailed.length === 0) return <div className="p-10 text-center">Cart is empty</div>;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-2xl font-bold text-charcoal mb-4">Shopping Cart</h1>
        <ul className="space-y-4">
          {detailed.map((l) => (
            <li key={l.key} className="flex gap-4 p-4 bg-white border border-border rounded-lg shadow-sm">
              <div className="relative w-24 h-24 bg-slate-100 rounded-md overflow-hidden shrink-0">
                {l.product.images && l.product.images.length > 0 && (
                  <Image src={l.product.images[0].url} alt={l.product.name} fill sizes="96px" className="object-cover" unoptimized />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/product/${l.product.slug}`} className="text-sm font-medium text-charcoal hover:text-primary line-clamp-2">
                  {l.product.name}
                </Link>
                {l.variantLabel && <p className="text-xs text-muted mt-0.5">{l.variantLabel}</p>}
                <p className="text-sm font-semibold mt-1">{formatNairaShort(l.unitKobo)}</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex items-center rounded border border-border">
                    <button onClick={() => setQty(l.productId, l.qty - 1, l.variantId)} className="px-2 h-8 text-sm">−</button>
                    <span className="w-8 text-center text-sm">{l.qty}</span>
                    <button onClick={() => setQty(l.productId, Math.min(l.stock, l.qty + 1), l.variantId)} disabled={l.qty >= l.stock} className="px-2 h-8 text-sm disabled:opacity-40">+</button>
                  </div>
                  <button onClick={() => remove(l.productId, l.variantId)} className="text-xs text-danger hover:underline">Remove</button>
                </div>
                {l.qty > l.stock && <p className="text-xs text-danger mt-1">Only {l.stock} available</p>}
              </div>
              <div className="text-sm font-semibold text-charcoal text-right whitespace-nowrap">{formatNairaShort(l.lineTotalKobo)}</div>
            </li>
          ))}
        </ul>
      </div>

      <aside className="rounded-lg border border-border p-4 h-fit md:sticky md:top-24 bg-white shadow-sm">
        <h2 className="font-semibold mb-3">Order summary</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatNairaShort(subtotalKobo)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{deliveryKobo === 0 ? "Free" : formatNairaShort(deliveryKobo)}</dd></div>
          <div className="flex justify-between border-t border-border pt-2 mt-2 font-semibold"><dt>Total</dt><dd>{formatNairaShort(totalKobo)}</dd></div>
        </dl>
        <Link href="/checkout" className="mt-4 block h-11 leading-[44px] text-center rounded bg-cta text-white text-sm font-semibold hover:bg-cta-hover">Proceed to checkout</Link>
        <Link href="/" className="mt-2 block text-center text-xs text-muted hover:text-primary">Continue shopping</Link>
      </aside>
    </div>
  );
}