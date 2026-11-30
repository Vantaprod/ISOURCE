"use client";

import { useState, useMemo } from "react";
import { useCart } from "@/context/CartContext";
import { initializePayment } from "@/app/actions/payment";
import { formatNairaShort } from "@/lib/format";
import Image from "next/image";
import Link from "next/link";
import type { ProductWithVendor } from "@/lib/catalog";

export default function CheckoutClient({ allProducts }: { allProducts: ProductWithVendor[] }) {
  const { lines, ready } = useCart();
  const [submitting, setSubmitting] = useState(false);

  const detailed = useMemo(() => {
    return lines.flatMap((line) => {
      if (line.bundleId) return [];
      const product = allProducts.find((p) => p.id === line.productId);
      if (!product) return [];
      const variant = line.variantId ? product.variants?.find((v) => v.id === line.variantId) : undefined;
      const unitKobo = variant?.priceKobo ?? product.priceKobo;
      return [{ ...line, product, variant, unitKobo, lineTotalKobo: unitKobo * line.qty }];
    });
  }, [lines, allProducts]);

  const subtotalKobo = detailed.reduce((s, l) => s + l.lineTotalKobo, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await initializePayment({
        items: detailed.map(d => ({ productId: d.productId, quantity: d.qty, unitPriceKobo: d.unitKobo })),
        total: subtotalKobo
      });
      if (res?.redirectUrl) window.location.href = res.redirectUrl;
    } catch (err) {
      alert("Payment failed.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) return <div className="p-10 text-center">Loading...</div>;
  if (detailed.length === 0) return <div className="p-10 text-center">Cart is empty</div>;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Checkout</h1>
        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-500">Payment integration pending...</p>
          <button type="submit" disabled={submitting} className="w-full mt-4 h-11 bg-[#f97316] text-white rounded-lg font-bold hover:bg-orange-600 disabled:opacity-50">
            {submitting ? "Processing..." : `Pay ${formatNairaShort(subtotalKobo)}`}
          </button>
        </form>
      </div>

      <aside className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
        <h2 className="font-bold mb-4 text-lg">Order Summary</h2>
        <ul className="space-y-4 mb-4">
          {detailed.map((l, i) => (
            <li key={i} className="flex gap-3 items-center">
              <Link href={`/product/${l.product.slug}`} className="relative w-12 h-12 rounded bg-slate-100 overflow-hidden shrink-0 block">
                {l.product.images && l.product.images[0] ? (
                  <Image src={(l.product.images[0] as any)?.url || l.product.images[0] || "/images/placeholder.svg"} alt={l.product.name} fill sizes="48px" className="object-cover" unoptimized />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[8px] text-slate-400">No Image</div>
                )}
              </Link>
              <div className="flex-1">
                <Link href={`/product/${l.product.slug}`} className="text-sm font-medium text-slate-900 hover:text-[#f97316] line-clamp-1 transition-colors">
                  {l.product.name}
                </Link>
                <p className="text-xs text-slate-500">Qty: {l.qty}</p>
              </div>
              <div className="text-sm font-semibold text-slate-900">{formatNairaShort(l.lineTotalKobo)}</div>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-slate-200 pt-3 font-bold text-base">
          <dt>Total</dt><dd className="text-[#f97316]">{formatNairaShort(subtotalKobo)}</dd>
        </div>
      </aside>
    </div>
  );
}