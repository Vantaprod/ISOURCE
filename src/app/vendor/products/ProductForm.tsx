"use client";

import { useActionState, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CategorySelector } from "@/components/ui/CategorySelector";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { type Category } from "@/types/catalog";
import { Package, Tag, DollarSign, Layers, FileText, ArrowRight, AlertCircle, CheckCircle2, ShieldCheck, MapPin, Video } from "lucide-react";

interface Props {`r`n  brands?: { id: string, name: string }[];
  formAction: (payload: FormData) => void;
  isPending: boolean;
  categories: Category[];
  initialData?: any;
}

export function ProductForm({ formAction, categories, brands, initialData }: Props) {
  const router = useRouter();
  const [state, dispatch, pending] = useActionState(formAction as any, null);
  
  const [price, setPrice] = useState(initialData?.priceNaira?.toString() || "");
  const [originalPrice, setOriginalPrice] = useState(initialData?.originalPriceNaira?.toString() || "");
  const [priceError, setPriceError] = useState("");
  const [showToast, setShowToast] = useState(false);
  
  const [selectedCategory, setSelectedCategory] = useState(initialData?.categorySlug || "");
  
  // Dynamic Logic Flags
  const isApparel = selectedCategory.includes("clothing") || selectedCategory.includes("shirt") || selectedCategory.includes("pant") || selectedCategory.includes("dress") || selectedCategory.includes("swim") || selectedCategory.includes("bra");
  const isShoe = selectedCategory.includes("shoe") || selectedCategory.includes("sneaker") || selectedCategory.includes("slipper") || selectedCategory.includes("boot");
  const isElectronics = selectedCategory.includes("electronic") || selectedCategory.includes("phone") || selectedCategory.includes("computer");
  const isSolar = selectedCategory.includes("solar") || selectedCategory.includes("inverter") || selectedCategory.includes("batter");

  // Warranty Checkbox State
  const [warranties, setWarranties] = useState<string[]>(initialData?.warrantyTypes || []);
  const toggleWarranty = (type: string) => {
    setWarranties(prev => prev.includes(type) ? prev.filter(w => w !== type) : [...prev, type]);
  };

  useEffect(() => {
    if (state?.success) {
      setShowToast(true);
      const timer = setTimeout(() => router.push("/vendor/products"), 1500);
      return () => clearTimeout(timer);
    }
  }, [state, router]);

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

  return (
    <form action={dispatch} className="max-w-5xl mx-auto space-y-8 pb-24 relative">
      {warranties.map(w => <input key={w} type="hidden" name="warrantyTypes" value={w} />)}
      
      {showToast && (
        <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in">
          <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center gap-3">
            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
            <h3 className="text-xl font-bold text-slate-900">Success!</h3>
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
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {initialData ? "Edit Product Listing" : "Create New Listing"}
        </h1>
        <p className="text-slate-500 mt-1">Select a category below to unlock the specific product form.</p>
      </div>

      {/* Category Selection (Always visible) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
          <Layers className="h-5 w-5 text-[#f97316]" />
          <h2 className="text-lg font-bold text-slate-900">1. Select Product Category *</h2>
        </div>
        <CategorySelector 
          name="categorySlug" 
          categories={categories as any} 
          defaultValue={initialData?.categorySlug || ""} 
          onChange={(slug) => setSelectedCategory(slug)}
        />
      </div>

      {/* DYNAMIC FORM (Only appears if a category is selected) */}
      {selectedCategory ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4 fade-in duration-300">
          
          <div className="lg:col-span-2 space-y-6">
            
            {/* Base Info */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
                <Package className="h-5 w-5 text-[#f97316]" />
                <div className="flex items-center justify-between w-full"><h2 className="text-lg font-bold text-slate-900">2. Product Information</h2><a href="/vendor/brands/register" className="text-xs font-semibold text-[#f97316] hover:underline">+ Register New Brand</a></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Product Name *</label>
                  <input name="name" defaultValue={initialData?.name} required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="Ex: Wireless Noise-Cancelling Headphones" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Brand *</label>
                  {brands && brands.length > 0 ? (
                    <select name="brandName" defaultValue={initialData?.brandName} required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316] bg-white">
                      <option value="">Select a registered brand</option>
                      {brands.map(b => (
                        <option key={b.id} value={b.name}>{b.name}</option>
                      ))}
                      <option value="Generic">Generic (No Brand)</option>
                    </select>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <input name="brandName" defaultValue="Generic" readOnly className="w-full h-11 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-500" />
                      <p className="text-xs text-amber-600 font-medium">You have no approved brands. <a href="/vendor/brands/register" className="underline font-bold">Register a brand here</a> to use it, or sell as 'Generic'.</p>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Model Name *</label>
                  <input name="model" defaultValue={initialData?.model} required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="Ex: WH-1000XM4" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Country of Production *</label>
                  <input name="countryOfProduction" defaultValue={initialData?.countryOfProduction} required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="Ex: China, USA, Nigeria" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Colors Available</label>
                  <input name="color" defaultValue={initialData?.color} className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="Ex: Black, White, Green" />
                </div>

                {/* DYNAMIC: Clothing Sizes */}
                {isApparel && (
                  <div className="md:col-span-2 animate-in fade-in">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Available Sizes (Clothing) *</label>
                    <select name="size" required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm bg-white focus:ring-2 focus:ring-[#f97316]">
                      <option value="">Select Size</option>
                      <option value="XS">XS</option>
                      <option value="S">S</option>
                      <option value="M">M</option>
                      <option value="L">L</option>
                      <option value="XL">XL</option>
                      <option value="XXL">XXL</option>
                      <option value="3XL">3XL</option>
                      <option value="Mixed">Mixed Sizes Available</option>
                    </select>
                  </div>
                )}

                {/* DYNAMIC: Shoe Sizes */}
                {isShoe && (
                  <div className="md:col-span-2 animate-in fade-in">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Shoe Size (EU/UK) *</label>
                    <select name="size" required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm bg-white focus:ring-2 focus:ring-[#f97316]">
                      <option value="">Select Shoe Size</option>
                      <option value="36">36</option>
                      <option value="37">37</option>
                      <option value="38">38</option>
                      <option value="39">39</option>
                      <option value="40">40</option>
                      <option value="41">41</option>
                      <option value="42">42</option>
                      <option value="43">43</option>
                      <option value="44">44</option>
                      <option value="45">45</option>
                      <option value="46">46</option>
                      <option value="Mixed">Mixed Sizes Available</option>
                    </select>
                  </div>
                )}

                {/* DYNAMIC: Weight (Electronics) */}
                {isElectronics && (
                  <div className="animate-in fade-in">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Weight (kg)</label>
                    <input name="weightKg" type="number" step="0.01" defaultValue={initialData?.weightKg} className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="Ex: 0.25" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Short Description *</label>
                <input name="shortDescription" defaultValue={initialData?.shortDescription} required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Description *</label>
                <textarea name="description" defaultValue={initialData?.description} required rows={5} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#f97316] resize-none" placeholder="Describe the product materials, features, and benefits..." />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
                <FileText className="h-5 w-5 text-[#f97316]" />
                <h2 className="text-lg font-bold text-slate-900">Media & Video</h2>
              </div>
              <p className="text-sm text-slate-500 mb-2">Image needs to be between 500x500 and 2000x2000 pixels. Max size 2MB.</p>
              <ImageUploader name="imageFiles" maxImages={8} />
              
              <div className="pt-4 border-t border-slate-100">
                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                  <Video className="h-4 w-4 text-slate-400" /> YouTube Video URL (Optional)
                </label>
                <input name="youtubeId" defaultValue={initialData?.youtubeId} className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="https://www.youtube.com/watch?v=..." />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
                <Tag className="h-5 w-5 text-[#f97316]" />
                <h2 className="text-lg font-bold text-slate-900">SKU</h2>
              </div>
              <div className="relative">
                <input name="sku" defaultValue={initialData?.sku} required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="e.g. WH-1000XM4" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
                <MapPin className="h-5 w-5 text-[#f97316]" />
                <h2 className="text-lg font-bold text-slate-900">Pickup Location</h2>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Pickup Address *</label>
                <textarea name="pickupAddress" defaultValue={initialData?.pickupAddress} required rows={3} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#f97316] resize-none" placeholder="Shop 4, Allen Avenue, Ikeja, Lagos." />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
                <DollarSign className="h-5 w-5 text-[#f97316]" />
                <h2 className="text-lg font-bold text-slate-900">Pricing & Inventory</h2>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Price (₦) *</label>
                <input name="priceNaira" type="text" value={price} onChange={handlePriceChange} required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Original Price (₦) *</label>
                <input name="originalPriceNaira" type="text" value={originalPrice} onChange={handleOriginalPriceChange} required className={`w-full h-11 rounded-lg border px-3 text-sm focus:ring-2 ${priceError ? 'border-red-500 focus:ring-red-500' : 'border-slate-300 focus:ring-[#f97316]'}`} placeholder="e.g. 15,000" />
                {priceError && <p className="text-xs text-red-500 mt-1 font-medium">{priceError}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Stock Quantity *</label>
                <input name="stock" type="number" min="0" defaultValue={initialData?.stock} required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" />
              </div>
            </div>

            {/* DYNAMIC: Warranty Checkboxes */}
            <div className={`bg-white rounded-2xl p-6 border shadow-sm space-y-5 ${isSolar || isElectronics ? 'border-[#f97316]/50 ring-1 ring-[#f97316]/20' : 'border-slate-200'}`}>
              <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
                <ShieldCheck className="h-5 w-5 text-[#f97316]" />
                <h2 className="text-lg font-bold text-slate-900">Warranty Options {isSolar && <span className="text-red-500 text-sm ml-1">* (Required for Solar)</span>}</h2>
              </div>
              <div className="space-y-2">
                {["Repair Warranty", "Replacement Warranty", "Manufacturer Warranty", "Seller Warranty"].map(w => (
                  <label key={w} className="flex items-center gap-3 cursor-pointer p-2 hover:bg-slate-50 rounded-lg transition-colors border border-transparent has-[:checked]:border-[#f97316] has-[:checked]:bg-[#f97316]/5">
                    <input 
                      type="checkbox" 
                      checked={warranties.includes(w)}
                      onChange={() => toggleWarranty(w)}
                      className="w-5 h-5 text-[#f97316] border-slate-300 rounded focus:ring-[#f97316]"
                    />
                    <span className="text-sm font-medium text-slate-700">{w}</span>
                  </label>
                ))}
              </div>
            </div>

          </div>
        </div>
      ) : (
        <div className="text-center py-20 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
          <Layers className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-700">Please Select a Category</h3>
          <p className="text-slate-500 text-sm mt-1">The form fields will adapt based on the category you choose above.</p>
        </div>
      )}

      {selectedCategory && (
        <div className="fixed bottom-0 left-0 right-0 lg:left-64 bg-white border-t border-slate-200 p-4 flex justify-end gap-3 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <button type="button" onClick={() => router.push('/vendor/products')} className="px-6 h-11 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={pending || !!priceError} className="px-6 h-11 rounded-lg bg-[#f97316] text-white text-sm font-medium hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 shadow-sm">
            {pending ? "Saving..." : (initialData ? "Save Changes" : "Publish Product")}
            {!pending && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      )}
    </form>
  );
}