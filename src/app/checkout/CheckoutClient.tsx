"use client";

import { useState, useMemo } from "react";
import { useCart } from "@/context/CartContext";
import { processCheckout } from "@/app/actions/checkout";
import { formatNairaShort } from "@/lib/format";
import Image from "next/image";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { useRouter } from "next/navigation";
import type { ProductWithVendor } from "@/lib/catalog";

export default function CheckoutClient({ allProducts }: { allProducts: ProductWithVendor[] }) {
  const { lines, ready, clear } = useCart();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Shipping Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Lagos");
  const [phone, setPhone] = useState("");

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
  const shippingFeeKobo = 200000; // Mock ₦2,000 delivery fee
  const totalKobo = subtotalKobo + shippingFeeKobo;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await processCheckout({
        items: detailed.map(d => ({ productId: d.productId, quantity: d.qty, variantId: d.variantId })),
        customerState: state,
        shippingFeeKobo,
        shippingFirstName: firstName,
        shippingLastName: lastName,
        shippingAddress: address,
        shippingCity: city,
        shippingPhone: phone
      });

      if (res.error) {
        setError(res.error);
        setSubmitting(false);
      } else if (res.success) {
        clear();
        router.push(`/checkout/confirmation/${res.orderNumber}`);
      }
    } catch (err: any) {
      setError("An unexpected error occurred.");
      setSubmitting(false);
    }
  }

  if (!ready) return <div className="p-10 text-center">Loading...</div>;
  if (detailed.length === 0) return <div className="p-10 text-center">Cart is empty</div>;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <h1 className="text-2xl font-extrabold text-slate-900">Checkout</h1>
        
        {error && <div className="p-4 bg-red-50 text-red-600 rounded-lg border border-red-200 font-medium">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          
          <div>
            <h2 className="text-lg font-bold mb-4">Shipping Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">First Name *</label>
                <input required value={firstName} onChange={e => setFirstName(e.target.value)} className="w-full h-10 border border-slate-300 rounded-lg px-3" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Last Name *</label>
                <input required value={lastName} onChange={e => setLastName(e.target.value)} className="w-full h-10 border border-slate-300 rounded-lg px-3" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Street Address *</label>
                <input required value={address} onChange={e => setAddress(e.target.value)} className="w-full h-10 border border-slate-300 rounded-lg px-3" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">City *</label>
                <input required value={city} onChange={e => setCity(e.target.value)} className="w-full h-10 border border-slate-300 rounded-lg px-3" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">State *</label>
                <CustomSelect 
                  name="state"
                  onChange={setState}
                  defaultValue="Lagos"
                  options={[
                    { label: "Lagos", value: "Lagos" },
                    { label: "Abuja", value: "Abuja" },
                    { label: "Rivers", value: "Rivers" },
                    { label: "Oyo", value: "Oyo" },
                    { label: "Kano", value: "Kano" }
                  ]} 
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Phone Number *</label>
                <input required value={phone} onChange={e => setPhone(e.target.value)} className="w-full h-10 border border-slate-300 rounded-lg px-3" placeholder="08012345678" />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <button type="submit" disabled={submitting} className="w-full h-12 bg-[#f97316] text-white rounded-lg font-bold hover:bg-orange-600 disabled:opacity-50 text-lg">
              {submitting ? "Processing..." : `Pay ${formatNairaShort(totalKobo)}`}
            </button>
          </div>
        </form>
      </div>

      <aside className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
        <h2 className="font-bold mb-4 text-lg">Order Summary</h2>
        <ul className="space-y-4 mb-4">
          {detailed.map((l, i) => (
            <li key={i} className="flex gap-3 items-center">
              <div className="relative w-12 h-12 rounded bg-slate-100 overflow-hidden shrink-0">
                 <Image src={(l.product.images[0] as any)?.url || l.product.images[0] || "/images/placeholder.svg"} alt={l.product.name} fill sizes="48px" className="object-cover" unoptimized />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900 line-clamp-1">{l.product.name}</p>
                <p className="text-xs text-slate-500">Qty: {l.qty}</p>
              </div>
              <div className="text-sm font-semibold text-slate-900">{formatNairaShort(l.lineTotalKobo)}</div>
            </li>
          ))}
        </ul>
        <div className="space-y-2 border-t border-slate-200 pt-3 text-sm">
          <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>{formatNairaShort(subtotalKobo)}</span></div>
          <div className="flex justify-between text-slate-500"><span>Delivery</span><span>{formatNairaShort(shippingFeeKobo)}</span></div>
          <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-200 mt-2">
            <dt>Total</dt><dd className="text-[#f97316]">{formatNairaShort(totalKobo)}</dd>
          </div>
        </div>
      </aside>
    </div>
  );
}