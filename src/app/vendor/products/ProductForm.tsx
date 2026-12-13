"use client";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { useActionState, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CategorySelector } from "@/components/ui/CategorySelector";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { type Category } from "@/types/catalog";
import { Package, Tag, DollarSign, Layers, FileText, ArrowRight, AlertCircle, CheckCircle2, ShieldCheck, MapPin, Video } from "lucide-react";

interface Props {
  brands?: { id: string, name: string }[];
  formAction: (payload: FormData) => void;
  isPending: boolean;
  categories: Category[];
  initialData?: any;
}

const WARRANTY_TYPES = [
  { key: "Repair Warranty", numField: "warrantyRepairNumber", unitField: "warrantyRepairUnit" },
  { key: "Replacement Warranty", numField: "warrantyReplacementNumber", unitField: "warrantyReplacementUnit" },
  { key: "Manufacturer Warranty", numField: "warrantyManufacturerNumber", unitField: "warrantyManufacturerUnit" },
  { key: "Seller Warranty", numField: "warrantySellerNumber", unitField: "warrantySellerUnit" },
];

export function ProductForm({ formAction, categories, brands, initialData }: Props) {
  const router = useRouter();
  const [state, dispatch, pending] = useActionState(formAction as any, null);
  
  const [price, setPrice] = useState(initialData?.priceNaira?.toString() || "");
  const [originalPrice, setOriginalPrice] = useState(initialData?.originalPriceNaira?.toString() || "");
  const [priceError, setPriceError] = useState("");
  const [showToast, setShowToast] = useState(false);
  
  const [selectedCategory, setSelectedCategory] = useState(initialData?.categorySlug || "");
  
  const isApparel = selectedCategory.includes("clothing") || selectedCategory.includes("shirt") || selectedCategory.includes("pant") || selectedCategory.includes("dress") || selectedCategory.includes("swim") || selectedCategory.includes("bra");
  const isShoe = selectedCategory.includes("shoe") || selectedCategory.includes("sneaker") || selectedCategory.includes("slipper") || selectedCategory.includes("boot");
  const isElectronics = selectedCategory.includes("electronic") || selectedCategory.includes("phone") || selectedCategory.includes("computer");
  const isSolar = selectedCategory.includes("solar") || selectedCategory.includes("inverter") || selectedCategory.includes("batter");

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
        <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50 flex items-center justify-center">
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

      {selectedCategory ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-6">
            
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
                <Package className="h-5 w-5 text-[#f97316]" />
                <div className="flex items-center justify-between w-full">
                  <h2 className="text-lg font-bold text-slate-900">2. Product Information</h2>
                  <a href="/vendor/brands/register" className="text-xs font-semibold text-[#f97316] hover:underline">+ Register New Brand</a>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Product Name *</label>
                  <input name="name" defaultValue={initialData?.name} required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="Ex: Wireless Noise-Cancelling Headphones" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Brand *</label>
                  <input
                    name="brandName"
                    defaultValue={initialData?.brandName || ""}
                    required
                    list="brand-suggestions"
                    className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316] focus:outline-none"
                    placeholder="e.g. Samsung, Apple, Generic"
                  />
                  <datalist id="brand-suggestions">
                    <option value="Generic" />
                    {brands?.map(b => <option key={b.id} value={b.name} />)}
                  </datalist>
                  <p className="text-xs text-slate-500 mt-1">
                    Select from the list or type a new brand name. <a href="/vendor/brands/register" className="text-[#f97316] hover:underline font-medium">Register a brand officially</a> to get the verified badge.
                  </p>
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

                {isApparel && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Available Sizes (Clothing) *</label>
                    <CustomSelect
                      name="size"
                      required
                      placeholder="Select Size"
                      options={[
                        { value: "XS", label: "XS" }, { value: "S", label: "S" }, { value: "M", label: "M" },
                        { value: "L", label: "L" }, { value: "XL", label: "XL" }, { value: "XXL", label: "XXL" },
                        { value: "3XL", label: "3XL" }, { value: "Mixed", label: "Mixed Sizes Available" }
                      ]}
                    />
                  </div>
                )}

                {isShoe && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Shoe Size (EU/UK) *</label>
                    <CustomSelect
                      name="size"
                      required
                      placeholder="Select Shoe Size"
                      options={[
                        { value: "36", label: "36" }, { value: "37", label: "37" }, { value: "38", label: "38" },
                        { value: "39", label: "39" }, { value: "40", label: "40" }, { value: "41", label: "41" },
                        { value: "42", label: "42" }, { value: "43", label: "43" }, { value: "44", label: "44" },
                        { value: "45", label: "45" }, { value: "46", label: "46" }, { value: "Mixed", label: "Mixed Sizes Available" }
                      ]}
                    />
                  </div>
                )}

                {isElectronics && (
                  <div>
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
              <input name="sku" defaultValue={initialData?.sku} required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" placeholder="e.g. WH-1000XM4" />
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
                <input name="originalPriceNaira" type="text" value={originalPrice} onChange={handleOriginalPriceChange} required className={"w-full h-11 rounded-lg border px-3 text-sm focus:ring-2 " + (priceError ? "border-red-500 focus:ring-red-500" : "border-slate-300 focus:ring-[#f97316]")} placeholder="e.g. 15,000" />
                {priceError && <p className="text-xs text-red-500 mt-1 font-medium">{priceError}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Stock Quantity *</label>
                <input name="stock" type="number" min="0" defaultValue={initialData?.stock} required className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#f97316]" />
              </div>
            </div>

            {/* WARRANTY SECTION — per-type durations */}
            <div className={"bg-white rounded-2xl p-6 border shadow-sm space-y-5 " + (isSolar || isElectronics ? "border-[#f97316]/50 ring-1 ring-[#f97316]/20" : "border-slate-200")}>
              <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-4">
                <ShieldCheck className="h-5 w-5 text-[#f97316]" />
                <h2 className="text-lg font-bold text-slate-900">
                  Warranty Options {isSolar && <span className="text-red-500 text-sm ml-1">* (Required for Solar)</span>}
                </h2>
              </div>
              
              <div className="space-y-3">
                {WARRANTY_TYPES.map(({ key, numField, unitField }) => {
                  const checked = warranties.includes(key);
                  return (
                    <div key={key} className={"rounded-lg border transition-colors " + (checked ? "border-[#f97316] bg-orange-50/40" : "border-slate-200 bg-white")}>
                      <label className="flex items-center gap-3 cursor-pointer p-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleWarranty(key)}
                          className="w-5 h-5 text-[#f97316] border-slate-300 rounded focus:ring-[#f97316]"
                        />
                        <span className="text-sm font-semibold text-slate-800">{key}</span>
                      </label>
                      {checked && (
                        <div className="px-3 pb-3 flex gap-2 ml-8">
                          <input
                            type="number"
                            name={numField}
                            min="1"
                            required
                            placeholder="e.g. 12"
                            className="w-24 h-10 border border-slate-300 rounded-lg px-3 text-sm focus:ring-2 focus:ring-[#f97316] focus:outline-none"
                          />
                          <div className="flex-1">
                            <CustomSelect
                              name={unitField}
                              defaultValue="months"
                              options={[
                                { value: "months", label: "Months" },
                                { value: "years", label: "Years" },
                              ]}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-slate-500 pt-2">
                Enter a duration for each warranty type you want to offer. The customer will see the total coverage automatically.
              </p>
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