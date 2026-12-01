"use client";

import { useActionState, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CategorySelector } from "@/components/ui/CategorySelector";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { createBulkProduct } from "@/app/actions/vendor";
import { Package, MapPin, DollarSign, Plus, Trash2, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";

export default function BulkProductPage({ categories }: { categories: any[] }) {
  const router = useRouter();
  const [state, dispatch, pending] = useActionState(createBulkProduct, null);
  
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [priceError, setPriceError] = useState("");
  
  const [tiers, setTiers] = useState([{ minQty: 10, priceNaira: "" }, { minQty: 50, priceNaira: "" }]);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (state?.success) {
      setShowToast(true);
      const timer = setTimeout(() => router.push("/vendor/products"), 1500);
      return () => clearTimeout(timer);
    }
  }, [state, router]);

  // Comma formatting logic
  const formatNumber = (val: string) => {
    const num = val.replace(/,/g, '');
    if (!num || isNaN(Number(num))) return num;
    return new Intl.NumberFormat('en-US').format(Number(num));
  };
  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => setPrice(formatNumber(e.target.value));
  const handleOriginalPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => setOriginalPrice(formatNumber(e.target.value));

  useEffect(() => {
    const p = Number(price.replace(/,/g, ''));
    const op = Number(originalPrice.replace(/,/g, ''));
    if (originalPrice && op <= p) setPriceError("Original price must be higher.");
    else setPriceError("");
  }, [price, originalPrice]);

  const addTier = () => setTiers([...tiers, { minQty: 0, priceNaira: "" }]);
  const removeTier = (index: number) => setTiers(tiers.filter((_, i) => i !== index));
  const updateTier = (index: number, field: string, value: any) => {
    const newTiers = [...tiers];
    newTiers[index] = { ...newTiers[index], [field]: value };
    setTiers(newTiers);
  };

  return (
    <form action={dispatch} className="max-w-5xl mx-auto space-y-8 pb-24 relative">
      <input type="hidden" name="wholesaleTiers" value={JSON.stringify(tiers)} />
      <input type="hidden" name="priceNaira" value={price.replace(/,/g, '')} />
      <input type="hidden" name="originalPriceNaira" value={originalPrice.replace(/,/g, '')} />

      {showToast && (
        <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center gap-3">
            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
            <h3 className="text-xl font-bold text-slate-900">Wholesale Published!</h3>
            <p className="text-slate-500">{state?.message}</p>
          </div>
        </div>
      )}

      {state?.error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-sm text-red-600 mb-4 shadow-sm">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p>{state.error}</p>
        </div>
      )}

      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create Wholesale Listing</h1>
        <p className="text-slate-500 mt-1">List items in bulk with tiered pricing for B2B buyers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
              <Package className="h-5 w-5 text-[#f97316]" />
              <h2 className="text-lg font-bold text-slate-900">Product Details</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Name *</label>
                <input name="name" required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Brand *</label>
                <input name="brandName" required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="Type 'Generic' if none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Model Name *</label>
                <input name="model" required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Country of Production *</label>
                <input name="countryOfProduction" required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Price (₦) *</label>
                <input type="text" value={price} onChange={handlePriceChange} required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="e.g. 15,000" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Original Price (₦) *</label>
                <input type="text" value={originalPrice} onChange={handleOriginalPriceChange} required className={`w-full h-11 rounded-lg border px-3 text-sm focus:ring-2 ${priceError ? 'border-red-500 focus:ring-red-500' : 'border-slate-300 focus:ring-[#f97316]'}`} placeholder="e.g. 20,000" />
                {priceError && <p className="text-xs text-red-500 mt-1 font-medium">{priceError}</p>}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Short Description *</label>
              <input name="shortDescription" required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Description *</label>
              <textarea name="description" required rows={4} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#f97316] resize-none" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
              <DollarSign className="h-5 w-5 text-[#f97316]" />
              <h2 className="text-lg font-bold text-slate-900">Wholesale Pricing Tiers</h2>
            </div>
            <p className="text-sm text-slate-500">Set the minimum quantity and the price per unit for that tier.</p>
            
            <div className="space-y-3">
              {tiers.map((tier, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="flex-1">
                    <input type="number" value={tier.minQty} onChange={(e) => updateTier(index, 'minQty', Number(e.target.value))} className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="Min Qty (e.g. 10)" required />
                  </div>
                  <div className="flex-1">
                    <input type="number" value={tier.priceNaira} onChange={(e) => updateTier(index, 'priceNaira', e.target.value)} className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="Price per unit (₦)" required />
                  </div>
                  <button type="button" onClick={() => removeTier(index)} className="p-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={addTier} className="flex items-center gap-2 text-sm font-semibold text-[#f97316] hover:text-orange-700 mt-2">
              <Plus className="h-4 w-4" /> Add Price Tier
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
              <Package className="h-5 w-5 text-[#f97316]" />
              <h2 className="text-lg font-bold text-slate-900">Product Images</h2>
            </div>
            <ImageUploader name="imageFiles" maxImages={8} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Organization</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
              <CategorySelector name="categorySlug" categories={categories as any} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Seller SKU *</label>
              <input name="sku" required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Total Stock Quantity *</label>
              <input name="stock" type="number" required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
              <MapPin className="h-5 w-5 text-[#f97316]" />
              <h2 className="text-lg font-bold text-slate-900">Logistics</h2>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Pickup Address *</label>
              <textarea name="pickupAddress" required rows={3} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm resize-none focus:ring-2 focus:ring-[#f97316]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Warranty Type *</label>
              <select name="warrantyType" required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm bg-white focus:ring-2 focus:ring-[#f97316]">
                <option value="">Select Warranty</option>
                <option value="Repair Warranty">Repair Warranty</option>
                <option value="Replacement Warranty">Replacement Warranty</option>
                <option value="Seller Warranty">Seller Warranty</option>
                <option value="Manufacturer Warranty">Manufacturer Warranty</option>
              </select>
            </div>
          </div>
        </div>

      </div>

      <div className="fixed bottom-0 left-0 right-0 lg:left-64 bg-white border-t border-slate-200 p-4 flex justify-end gap-3 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <button type="button" onClick={() => router.push('/vendor/products')} className="px-6 h-11 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
          Cancel
        </button>
        <button type="submit" disabled={pending || !!priceError} className="px-6 h-11 rounded-lg bg-[#f97316] text-white text-sm font-medium hover:bg-orange-600 disabled:opacity-50 flex items-center gap-2 shadow-sm">
          {pending ? "Saving..." : "Publish Wholesale"}
          {!pending && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </form>
  );
}