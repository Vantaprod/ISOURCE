"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { getShippingQuote } from "@/app/actions/shipping";
import { checkStock } from "@/app/actions/checkout";
import { initializePayment } from "@/app/actions/payment";
import { formatNairaShort } from "@/lib/format";
import Link from "next/link";

const NIGERIAN_STATES = ["Lagos", "Abuja", "Rivers", "Oyo", "Kano", "Enugu", "Kaduna"];
const DELIVERY_METHODS = [
  { id: "home-delivery", label: "Home Delivery" },
  { id: "pickup-station", label: "Pickup Station" }
];

export default function CheckoutPage() {
  const { lines, ready } = useCart();
  const router = useRouter();

  const [form, setForm] = useState({
    state: "Lagos",
    deliveryMethod: "home-delivery",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [shippingFeeKobo, setShippingFeeKobo] = useState(0);
  const [shippingError, setShippingError] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [policyAccepted, setPolicyAccepted] = useState(false);

  const isPickup = form.deliveryMethod === "pickup-station";

  const detailed = useMemo(() => {
    return lines.flatMap((line) => {
      // Mock product data for checkout (in a real app, you fetch from DB/context)
      const product = { id: line.productId, name: "Product Name", priceKobo: 100000, stock: 10, slug: "product-slug", variants: [] };
      if (!product) return [];
      const variant = line.variantId ? product.variants?.find((v: any) => v.id === line.variantId) : undefined;
      const unitKobo = variant?.priceKobo ?? product.priceKobo;
      return [{ productId: line.productId, qty: line.qty, unitKobo, product, variantLabel: variant?.label, lineTotalKobo: unitKobo * line.qty }];
    });
  }, [lines]);

  const subtotalKobo = detailed.reduce((s, l) => s + l.lineTotalKobo, 0);

  useEffect(() => {
    if (!isPickup) {
      setIsCalculating(true);
      setShippingError(null);
      const t = setTimeout(async () => {
        try {
          const res = await getShippingQuote({
            items: detailed.map(d => ({ productId: d.productId, quantity: d.qty })),
            customerState: form.state,
            isPickup: false
          });
          if ("error" in res) {
            setShippingError(res.error);
            setShippingFeeKobo(0);
          } else {
            setShippingFeeKobo(res.quote.feeKobo);
          }
        } catch (err) {
          setShippingError("Failed to calculate shipping.");
        } finally {
          setIsCalculating(false);
        }
      }, 400);
      return () => clearTimeout(t);
    } else {
      setShippingFeeKobo(0);
    }
  }, [detailed, form.state, isPickup]);

  const totalKobo = subtotalKobo + shippingFeeKobo;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!policyAccepted) { setSubmitError("Please accept the shipping policy."); return; }
    if (isPickup) { setSubmitError("Pickup station logic not yet implemented."); return; }

    setSubmitting(true);
    try {
      const res = await initializePayment({
        items: detailed.map(d => ({ productId: d.productId, quantity: d.qty, unitPriceKobo: d.unitKobo })),
        customerState: form.state,
        isPickup,
        shippingFeeKobo
      });
      
      if (res?.error) {
        setSubmitError(res.error);
        setSubmitting(false);
      } else if (res?.redirectUrl) {
        window.location.href = res.redirectUrl;
      }
    } catch (err: any) {
      setSubmitError(err.message || "An unexpected error occurred.");
      setSubmitting(false);
    }
  }

  if (!ready) return <div className="p-10 text-center">Loading cart...</div>;
  if (detailed.length === 0) return <div className="p-10 text-center">Cart is empty</div>;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <h1 className="text-2xl font-extrabold text-charcoal">Checkout</h1>
        
        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <label className="block text-sm font-medium mb-1">Delivery State</label>
            <select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full h-10 rounded border border-border px-3 text-sm focus:ring-2 focus:ring-[#f97316]">
              {NIGERIAN_STATES.map(st => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Delivery Method</label>
            <div className="space-y-2">
              {DELIVERY_METHODS.map(m => (
                <label key={m.id} className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="deliveryMethod" value={m.id} checked={form.deliveryMethod === m.id} onChange={(e) => setForm({ ...form, deliveryMethod: e.target.value })} className="w-4 h-4 text-[#f97316]" />
                  <span className="text-sm">{m.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4">
            <input type="checkbox" checked={policyAccepted} onChange={(e) => setPolicyAccepted(e.target.checked)} className="w-4 h-4 mt-1" />
            <span className="text-sm text-slate-600">I agree to the shipping and returns policy.</span>
          </div>

          {submitError && <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-600">{submitError}</div>}

          <button type="submit" disabled={submitting || isCalculating || !!shippingError} className="w-full mt-4 h-11 bg-[#f97316] text-white rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50">
            {submitting ? "Processing..." : `Pay ${formatNairaShort(totalKobo)}`}
          </button>
        </form>
      </div>

      <aside className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
        <h2 className="font-bold mb-4 text-lg">Order Summary</h2>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd>{formatNairaShort(subtotalKobo)}</dd></div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Delivery</dt>
            <dd>{isCalculating ? "Calculating..." : shippingError ? <span className="text-red-500">Error</span> : formatNairaShort(shippingFeeKobo)}</dd>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-3 mt-3 font-bold text-base"><dt>Total</dt><dd className="text-[#f97316]">{formatNairaShort(totalKobo)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}