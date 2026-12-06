"use client";

import { useState, useMemo } from "react";
import { useCart } from "@/context/CartContext";
import { processCheckout } from "@/app/actions/checkout";
import { formatNairaShort } from "@/lib/format";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Truck, Store, MapPin } from "lucide-react";

export default function CheckoutClient({ allProducts }: { allProducts: any[] }) {
  const { lines, ready, clear } = useCart();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [deliveryType, setDeliveryType] = useState<"DELIVERY" | "PICKUP" | null>(null);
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
      const variant = line.variantId ? product.variants?.find((v: any) => v.id === line.variantId) : undefined;
      const unitKobo = variant?.priceKobo ?? product.priceKobo;
      return [{ ...line, product, variant, unitKobo, lineTotalKobo: unitKobo * line.qty }];
    });
  }, [lines, allProducts]);

  const vendors = useMemo(() => {
    const vendorSet = new Map();
    detailed.forEach(item => {
      if (item.product?.vendor) {
        vendorSet.set(item.product.vendor.id, { 
          id: item.product.vendor.id, 
          storeName: item.product.vendor.storeName,
          address: item.product.pickupAddress || item.product.vendor.pickupAddress || "Address not specified",
          phone: item.product.vendor.user?.phone || "Phone not specified"
        });
      }
    });
    return Array.from(vendorSet.values());
  }, [detailed]);

  const subtotalKobo = detailed.reduce((s, l) => s + l.lineTotalKobo, 0);
  
  const shippingFeeKobo = deliveryType === "DELIVERY" ? (state === "Lagos" ? 200000 : 350000) : 0;
  const totalKobo = subtotalKobo + shippingFeeKobo;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!deliveryType) return;
    
    setSubmitting(true);
    setError(null);

    try {
      const form = e.target as HTMLFormElement;
      const paymentMethod = (form.elements.namedItem("paymentMethod") as HTMLInputElement)?.value || "pay-now";

      const res = await processCheckout({
        items: detailed.map(d => ({ productId: d.productId, quantity: d.qty, variantId: d.variantId })),
        customerState: state,
        shippingFeeKobo,
        shippingFirstName: firstName,
        shippingLastName: lastName,
        shippingAddress: address,
        shippingCity: city,
        shippingPhone: phone,
        deliveryType,
        paymentMethod: paymentMethod === "pay-on-pickup" ? "PAY_ON_PICKUP" : "PAYSTACK"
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

  if (!deliveryType) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
        <h1 className="text-3xl font-extrabold text-slate-900 text-center">How would you like to get your order?</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <button onClick={() => setDeliveryType("DELIVERY")} className="bg-white p-8 rounded-2xl border-2 border-slate-200 hover:border-[#f97316] hover:shadow-lg transition-all text-center group">
            <Truck className="h-12 w-12 text-slate-400 group-hover:text-[#f97316] mx-auto mb-4 transition-colors" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">Door Delivery</h2>
            <p className="text-sm text-slate-500">Get it delivered to your doorstep.</p>
          </button>
          <button onClick={() => setDeliveryType("PICKUP")} className="bg-white p-8 rounded-2xl border-2 border-slate-200 hover:border-[#f97316] hover:shadow-lg transition-all text-center group">
            <Store className="h-12 w-12 text-slate-400 group-hover:text-[#f97316] mx-auto mb-4 transition-colors" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">Pickup Station</h2>
            <p className="text-sm text-slate-500">Pick up your order from the vendor.</p>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <button onClick={() => setDeliveryType(null)} className="text-sm text-slate-500 hover:text-[#f97316] mb-2">← Change Delivery Method</button>
        <h1 className="text-2xl font-extrabold text-slate-900">{deliveryType === "DELIVERY" ? "Delivery Details" : "Pickup Details"}</h1>
        
        {error && <div className="p-4 bg-red-50 text-red-600 rounded-lg border border-red-200 font-medium">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div>
            <h2 className="text-lg font-bold mb-4">Customer Information</h2>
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
                <label className="block text-sm font-medium mb-1">Phone Number *</label>
                <input required value={phone} onChange={e => setPhone(e.target.value)} className="w-full h-10 border border-slate-300 rounded-lg px-3" placeholder="08012345678" />
              </div>
            </div>
          </div>

          {deliveryType === "DELIVERY" && (
            <div className="pt-4 border-t border-slate-200">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><MapPin className="h-5 w-5 text-[#f97316]" /> Delivery Address</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <select value={state} onChange={e => setState(e.target.value)} className="w-full h-10 border border-slate-300 rounded-lg px-3">
                    <option value="Lagos">Lagos</option>
                    <option value="Abuja">Abuja</option>
                    <option value="Rivers">Rivers</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {deliveryType === "PICKUP" && vendors.length > 0 && (
            <div className="pt-4 border-t border-slate-200">
              <h2 className="text-lg font-bold mb-4">Pickup Station Details</h2>
              {vendors.map(vendor => (
                <div key={vendor.id} className="bg-slate-50 rounded-lg p-4 mb-3">
                  <p className="font-bold text-slate-900">{vendor.storeName}</p>
                  <p className="text-sm text-slate-600">{vendor.address}</p>
                  <p className="text-sm text-slate-600">{vendor.phone}</p>
                </div>
              ))}
              <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-sm font-medium text-amber-800">You will pick up your order from the vendor location above.</p>
              </div>
            </div>
          )}

          {deliveryType === "PICKUP" && (
            <div className="pt-4 border-t border-slate-200">
              <h2 className="text-lg font-bold mb-4">Payment Method</h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                  <input type="radio" name="paymentMethod" value="pay-now" defaultChecked className="w-4 h-4 text-[#f97316]" />
                  <div>
                    <p className="font-medium">Pay Now (Online)</p>
                    <p className="text-xs text-slate-500">Pay securely via Paystack before picking up.</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                  <input type="radio" name="paymentMethod" value="pay-on-pickup" className="w-4 h-4 text-[#f97316]" />
                  <div>
                    <p className="font-medium">Pay on Pickup (Cash/Transfer)</p>
                    <p className="text-xs text-slate-500">Pay when you arrive at the pickup station.</p>
                  </div>
                </label>
              </div>
            </div>
          )}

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
          <div className="flex justify-between text-slate-500">
            <span>{deliveryType === "PICKUP" ? "Pickup" : "Delivery"}</span>
            <span>{shippingFeeKobo === 0 ? "Free" : formatNairaShort(shippingFeeKobo)}</span>
          </div>
          <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-200 mt-2">
            <dt>Total</dt><dd className="text-[#f97316]">{formatNairaShort(totalKobo)}</dd>
          </div>
        </div>
      </aside>
    </div>
  );
}