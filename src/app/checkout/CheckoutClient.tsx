"use client";

import { useState, useMemo, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { processCheckout } from "@/app/actions/checkout";
import { getShippingQuote } from "@/app/actions/shipping";
import { initializePayment } from "@/app/actions/payment";
import { formatNairaShort } from "@/lib/format";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Truck,
  Store,
  MapPin,
  Loader2,
  ShoppingBag,
  Wallet,
} from "lucide-react";

const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
];

type PaymentSettingsProp = {
  payNowEnabled: boolean;
  payOnPickupEnabled: boolean;
};

export default function CheckoutClient({
  allProducts = [],
  walletBalanceKobo = 0,
  paymentSettings = { payNowEnabled: true, payOnPickupEnabled: false },
}: {
  allProducts: any[];
  walletBalanceKobo: number;
  paymentSettings?: PaymentSettingsProp;
}) {
  const { lines = [], ready, clear } = useCart();
  const router = useRouter();

  const payNowEnabled = paymentSettings?.payNowEnabled ?? true;
  const payOnPickupEnabled = paymentSettings?.payOnPickupEnabled ?? false;

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [deliveryType, setDeliveryType] = useState<
    "DELIVERY" | "PICKUP" | null
  >(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Lagos");
  const [phone, setPhone] = useState("");

  const [useWallet, setUseWallet] = useState(false);

  const [shippingQuotes, setShippingQuotes] = useState<
    { vendorId: string; vendorName: string; feeKobo: number }[]
  >([]);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingError, setShippingError] = useState<string | null>(null);

  const detailed = useMemo(() => {
    return lines.flatMap((line) => {
      if (line.bundleId) return [];
      const product = allProducts.find((p) => p.id === line.productId);
      if (!product) return [];
      const variant = line.variantId
        ? product.variants?.find((v: any) => v.id === line.variantId)
        : undefined;
      const unitKobo = variant?.priceKobo ?? product.priceKobo;
      return [
        {
          ...line,
          product,
          variant,
          unitKobo,
          lineTotalKobo: unitKobo * line.qty,
        },
      ];
    });
  }, [lines, allProducts]);

  const vendors = useMemo(() => {
    const vendorSet = new Map<
      string,
      { id: string; storeName: string; address: string; phone: string }
    >();

    detailed.forEach((item) => {
      const v: any = item.product?.vendor;
      if (!v) return;

      const vendorId = v.id || v.slug || "unknown";

      const pickupAddress =
        (item.product as any)?.pickupAddress ||
        v.pickupAddress ||
        v.dispatchAddress ||
        v.location ||
        "Address not specified";

      const phone =
        v.dispatchPhone ||
        v.afterSalesPhone ||
        v.user?.phone ||
        "Phone not specified";

      if (!vendorSet.has(vendorId)) {
        vendorSet.set(vendorId, {
          id: vendorId,
          storeName: v.storeName || v.name || "Vendor",
          address: pickupAddress,
          phone,
        });
      }
    });

    return Array.from(vendorSet.values());
  }, [detailed]);

  const subtotalKobo = detailed.reduce((s, l) => s + l.lineTotalKobo, 0);

  useEffect(() => {
    async function fetchShipping() {
      if (deliveryType !== "DELIVERY" || detailed.length === 0) {
        setShippingQuotes([]);
        setShippingError(null);
        return;
      }

      setShippingLoading(true);
      setShippingError(null);

      try {
        const res = await getShippingQuote({
          items: detailed.map((d) => ({
            productId: d.productId,
            quantity: d.qty,
          })),
          customerState: state,
        });

        if (res.error) {
          setShippingError(res.error);
          setShippingQuotes([]);
        } else if (res.ok) {
          setShippingQuotes(res.quotes);
        }
      } catch (err) {
        setShippingError("Failed to calculate shipping for this destination.");
        setShippingQuotes([]);
      } finally {
        setShippingLoading(false);
      }
    }
    fetchShipping();
  }, [deliveryType, state, detailed]);

  const totalShippingKobo =
    deliveryType === "DELIVERY"
      ? shippingQuotes.reduce((sum, q) => sum + q.feeKobo, 0)
      : 0;
  const totalKobo = subtotalKobo + totalShippingKobo;

  const walletToUse = useWallet ? Math.min(walletBalanceKobo, totalKobo) : 0;
  const remainingToPay = totalKobo - walletToUse;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!deliveryType) return;
    if (deliveryType === "DELIVERY" && shippingError) {
      setError(shippingError);
      return;
    }

    const form = e.target as HTMLFormElement;
    const paymentMethod =
      (form.elements.namedItem("paymentMethod") as HTMLInputElement)?.value ||
      "pay-now";

    if (paymentMethod === "pay-now" && !payNowEnabled) {
      setError("Online payment is currently disabled. Please choose another method or check back soon.");
      return;
    }

    if (paymentMethod === "pay-on-pickup" && !payOnPickupEnabled) {
      setError("Pay on Pickup is coming soon and is currently unavailable.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await processCheckout({
        items: detailed.map((d) => ({
          productId: d.productId,
          quantity: d.qty,
          variantId: d.variantId,
        })),
        customerState: state,
        shippingQuotes: deliveryType === "DELIVERY" ? shippingQuotes : [],
        shippingFirstName: firstName,
        shippingLastName: lastName,
        shippingAddress: address,
        shippingCity: city,
        shippingPhone: phone,
        deliveryType,
        paymentMethod:
          paymentMethod === "pay-on-pickup" ? "MANUAL" : "PAYSTACK",
        walletAmountKobo: walletToUse,
      });

      if (res.error) {
        setError(res.error);
        setSubmitting(false);
        return;
      }

      if (res.success && res.orderId) {
        // If wallet fully covered, skip Paystack
        if (!res.requiresPayment) {
          clear();
          router.push(`/checkout/confirmation/${res.orderNumber}`);
          return;
        }

        // Partial or no wallet - go to Paystack for remaining amount
        if (paymentMethod === "pay-now") {
          const payRes = await initializePayment({
            orderId: res.orderId,
            email: email,
            amountKobo: res.remainingKobo || remainingToPay,
          });

          if (payRes.success && payRes.authorizationUrl) {
            window.location.replace(payRes.authorizationUrl);
          } else {
            setError(payRes.error || "Failed to open payment gateway.");
            setSubmitting(false);
          }
        } else {
          clear();
          router.push(`/checkout/confirmation/${res.orderNumber}`);
        }
      }
    } catch (err: any) {
      setError("An unexpected error occurred.");
      setSubmitting(false);
    }
  }

  if (!ready) return <div className="p-10 text-center">Loading...</div>;

  if (!lines || lines.length === 0 || detailed.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="bg-white p-10 rounded-2xl border border-slate-200 shadow-sm">
          <ShoppingBag className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
            Your cart is empty
          </h1>
          <p className="text-slate-500 mb-8">
            Add products to your cart to proceed.
          </p>
          <Link
            href="/"
            className="px-6 py-3 bg-[#f97316] text-white rounded-lg font-bold hover:bg-orange-600"
          >
            Keep shopping
          </Link>
        </div>
      </div>
    );
  }

  if (!deliveryType) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
        <h1 className="text-3xl font-extrabold text-slate-900 text-center">
          How would you like to get your order?
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <button
            onClick={() => setDeliveryType("DELIVERY")}
            className="bg-white p-8 rounded-2xl border-2 border-slate-200 hover:border-[#f97316] hover:shadow-lg transition-all text-center group"
          >
            <Truck className="h-12 w-12 text-slate-400 group-hover:text-[#f97316] mx-auto mb-4 transition-colors" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Door Delivery
            </h2>
            <p className="text-sm text-slate-500">
              Get it delivered to your doorstep.
            </p>
          </button>
          <button
            onClick={() => setDeliveryType("PICKUP")}
            className="bg-white p-8 rounded-2xl border-2 border-slate-200 hover:border-[#f97316] hover:shadow-lg transition-all text-center group"
          >
            <Store className="h-12 w-12 text-slate-400 group-hover:text-[#f97316] mx-auto mb-4 transition-colors" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              Pickup Station
            </h2>
            <p className="text-sm text-slate-500">
              Pick up your order from the vendor.
            </p>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <button
          onClick={() => setDeliveryType(null)}
          className="text-sm text-slate-500 hover:text-[#f97316] mb-2"
        >
          ← Change Delivery Method
        </button>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {deliveryType === "DELIVERY"
            ? "Delivery Details"
            : "Pickup Details"}
        </h1>

        {error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-lg border border-red-200 font-medium">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 bg-white p-6 rounded-xl border border-slate-200 shadow-sm"
        >
          <div>
            <h2 className="text-lg font-bold mb-4">Customer Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  First Name *
                </label>
                <input
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full h-10 border border-slate-300 rounded-lg px-3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Last Name *
                </label>
                <input
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full h-10 border border-slate-300 rounded-lg px-3"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 border border-slate-300 rounded-lg px-3"
                  placeholder="you@example.com"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">
                  Phone Number *
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-10 border border-slate-300 rounded-lg px-3"
                  placeholder="08012345678"
                />
              </div>
            </div>
          </div>

          {deliveryType === "DELIVERY" && (
            <div className="pt-4 border-t border-slate-200">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#f97316]" /> Delivery Address
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">
                    Street Address *
                  </label>
                  <input
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full h-10 border border-slate-300 rounded-lg px-3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    City *
                  </label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-10 border border-slate-300 rounded-lg px-3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    State *
                  </label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full h-10 border border-slate-300 rounded-lg px-3 bg-white"
                  >
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {deliveryType === "PICKUP" && vendors.length > 0 && (
            <div className="pt-4 border-t border-slate-200">
              <h2 className="text-lg font-bold mb-4">Pickup Station Details</h2>
              {vendors.map((vendor) => (
                <div key={vendor.id} className="bg-slate-50 rounded-lg p-4 mb-3">
                  <p className="font-bold text-slate-900">{vendor.storeName}</p>
                  <p className="text-sm text-slate-600">{vendor.address}</p>
                  <p className="text-sm text-slate-600">{vendor.phone}</p>
                </div>
              ))}
              <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-sm font-medium text-amber-800">
                  You will pick up your order from the vendor location above.
                </p>
              </div>
            </div>
          )}

          {/* WALLET TOGGLE */}
          {walletBalanceKobo > 0 && (
            <div className="pt-4 border-t border-slate-200">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useWallet}
                    onChange={(e) => setUseWallet(e.target.checked)}
                    className="w-4 h-4 mt-1 text-[#f97316] focus:ring-[#f97316]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Wallet className="h-4 w-4 text-[#f97316]" />
                      <p className="font-bold text-slate-900">
                        Use Isource Wallet Balance
                      </p>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Available:{" "}
                      <span className="font-bold text-[#f97316]">
                        {formatNairaShort(walletBalanceKobo)}
                      </span>
                      {useWallet && (
                        <span className="ml-2">
                          — Applying{" "}
                          <span className="font-bold">
                            {formatNairaShort(walletToUse)}
                          </span>{" "}
                          to this order
                        </span>
                      )}
                    </p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {deliveryType === "PICKUP" && (
            <div className="pt-4 border-t border-slate-200">
              <h2 className="text-lg font-bold mb-4">Payment Method</h2>
              <div className="space-y-3">
                {/* Pay Now */}
                <label
                  className={`flex items-center gap-3 p-3 border rounded-lg transition-colors ${
                    payNowEnabled
                      ? "border-slate-200 cursor-pointer hover:bg-slate-50"
                      : "border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="pay-now"
                    defaultChecked={payNowEnabled}
                    disabled={!payNowEnabled}
                    className="w-4 h-4 text-[#f97316] disabled:cursor-not-allowed"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">Pay Now (Online)</p>
                      {!payNowEnabled && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-200 text-slate-600">
                          Coming Soon
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Pay securely via Paystack before picking up.
                    </p>
                  </div>
                </label>

                {/* Pay on Pickup */}
                <label
                  className={`flex items-center gap-3 p-3 border rounded-lg transition-colors ${
                    payOnPickupEnabled
                      ? "border-slate-200 cursor-pointer hover:bg-slate-50"
                      : "border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="pay-on-pickup"
                    disabled={!payOnPickupEnabled}
                    className="w-4 h-4 text-[#f97316] disabled:cursor-not-allowed"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">
                        Pay on Pickup (Cash/Transfer)
                      </p>
                      {!payOnPickupEnabled && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-700">
                          Coming Soon
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {payOnPickupEnabled
                        ? "Pay when you arrive at the pickup station."
                        : "Currently unavailable — coming soon."}
                    </p>
                  </div>
                </label>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200">
            <button
              type="submit"
              disabled={
                submitting ||
                (deliveryType === "DELIVERY" && shippingLoading)
              }
              className="w-full h-12 bg-[#f97316] text-white rounded-lg font-bold hover:bg-orange-600 disabled:opacity-50 text-lg flex items-center justify-center gap-2"
            >
              {submitting ? (
                "Processing..."
              ) : shippingLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> Calculating
                  Shipping...
                </>
              ) : remainingToPay > 0 ? (
                `Pay ${formatNairaShort(remainingToPay)}`
              ) : (
                `Complete Order with Wallet`
              )}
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
                <Image
                  src={
                    (l.product.images[0] as any)?.url ||
                    l.product.images[0] ||
                    "/images/placeholder.svg"
                  }
                  alt={l.product.name}
                  fill
                  sizes="48px"
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900 line-clamp-1">
                  {l.product.name}
                </p>
                <p className="text-xs text-slate-500">Qty: {l.qty}</p>
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {formatNairaShort(l.lineTotalKobo)}
              </div>
            </li>
          ))}
        </ul>

        <div className="space-y-2 border-t border-slate-200 pt-3 text-sm">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span>{formatNairaShort(subtotalKobo)}</span>
          </div>

          {deliveryType === "DELIVERY" && (
            <div className="space-y-2">
              {shippingLoading ? (
                <div className="flex justify-between text-slate-500">
                  <span>Shipping</span>
                  <span>Calculating...</span>
                </div>
              ) : shippingError ? (
                <div className="text-red-500 text-sm font-medium">
                  {shippingError}
                </div>
              ) : shippingQuotes.length > 0 ? (
                shippingQuotes.map((q) => (
                  <div
                    key={q.vendorId}
                    className="flex justify-between text-slate-500"
                  >
                    <span className="truncate pr-2">
                      Shipping ({q.vendorName})
                    </span>
                    <span className="whitespace-nowrap">
                      {formatNairaShort(q.feeKobo)}
                    </span>
                  </div>
                ))
              ) : null}
            </div>
          )}

          {deliveryType === "PICKUP" && (
            <div className="flex justify-between text-slate-500">
              <span>Pickup</span>
              <span>Free</span>
            </div>
          )}

          {walletToUse > 0 && (
            <div className="flex justify-between text-[#f97316] font-medium">
              <span className="flex items-center gap-1">
                <Wallet className="h-4 w-4" /> Wallet Credit
              </span>
              <span>-{formatNairaShort(walletToUse)}</span>
            </div>
          )}

          <div className="flex justify-between font-bold text-base pt-3 border-t border-slate-200 mt-2">
            <dt>{walletToUse > 0 ? "Amount to Pay" : "Total"}</dt>
            <dd className="text-[#f97316]">
              {formatNairaShort(remainingToPay)}
            </dd>
          </div>

          {walletToUse > 0 && walletToUse < totalKobo && (
            <p className="text-xs text-slate-500 mt-1">
              Wallet pays {formatNairaShort(walletToUse)} of{" "}
              {formatNairaShort(totalKobo)}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}