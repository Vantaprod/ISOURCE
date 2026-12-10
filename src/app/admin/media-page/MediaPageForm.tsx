"use client";

import { useState, useRef } from "react";
import { updateMediaPageImages } from "@/app/actions/admin-content";
import { Loader2, UploadCloud, X } from "lucide-react";

function ImageDropzone({ 
  name, 
  label, 
  description, 
  initialImageUrl 
}: { 
  name: string; 
  label: string; 
  description: string; 
  initialImageUrl?: string | null;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(initialImageUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setPreview(URL.createObjectURL(file));
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="font-bold text-slate-800 text-sm">{label}</h3>
        <p className="text-xs text-slate-500">{description}</p>
      </div>

      <div 
        className={`relative flex flex-col items-center justify-center w-full h-40 rounded-xl border-2 border-dashed transition-all duration-200 overflow-hidden cursor-pointer ${
          isDragging ? "border-[#f97316] bg-orange-50" : "border-slate-300 bg-slate-50 hover:bg-slate-100"
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.length > 0) {
            handleFile(e.dataTransfer.files[0]);
            if (fileInputRef.current) fileInputRef.current.files = e.dataTransfer.files;
          }
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          name={name} 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={(e) => e.target.files && handleFile(e.target.files[0])}
        />

        {preview ? (
          <>
            <img src={preview} alt="Preview" className="w-full h-full object-cover absolute inset-0" />
            <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
              <p className="text-white text-sm font-bold flex items-center gap-2">
                <UploadCloud className="h-4 w-4" /> Click to replace
              </p>
            </div>
            <button 
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPreview(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="absolute top-2 right-2 bg-white text-red-500 p-1.5 rounded-full shadow-md hover:bg-red-50 z-10"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-slate-500 pointer-events-none">
            <UploadCloud className={`w-8 h-8 mb-2 ${isDragging ? "text-[#f97316]" : "text-slate-400"}`} />
            <p className="text-xs font-semibold">Click to upload or drag and drop</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function MediaPageForm({ initialData }: { initialData: any }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    const formData = new FormData(e.target as HTMLFormElement);
    const res = await updateMediaPageImages(formData);
    if (res.error) setMessage(`❌ ${res.error}`);
    else setMessage("✅ Images and text saved successfully!");
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
      {message && (
        <div className={`p-4 rounded-lg font-medium text-sm ${message.includes("✅") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
          {message}
        </div>
      )}

      <div>
        <h2 className="text-xl font-extrabold text-slate-900 mb-4">Homepage Promotional Banners</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ImageDropzone 
            name="bundleImage" 
            label="Solar Bundle Deals Image" 
            description="Shown inside the dark promo card on the homepage."
            initialImageUrl={initialData?.bundleImageUrl} 
          />
          <ImageDropzone 
            name="helpImage" 
            label="Need Help Choosing? Image" 
            description="Shown in the light promo card on the homepage."
            initialImageUrl={initialData?.helpImageUrl} 
          />
        </div>
      </div>

      <hr className="border-slate-100" />

      <div>
        <h2 className="text-xl font-extrabold text-slate-900 mb-4">Account Dashboard Banner</h2>
        <p className="text-sm text-slate-500 mb-4">The banner shown on the right side of the "Good morning" greeting in the customer dashboard.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Title</label>
              <input type="text" name="accountBannerTitle" defaultValue={initialData?.accountBannerTitle || "Shop Smart, Live Better"} className="w-full border border-slate-300 rounded-lg p-2" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Subtitle</label>
              <input type="text" name="accountBannerSubtitle" defaultValue={initialData?.accountBannerSubtitle || "Great products. Trusted sellers."} className="w-full border border-slate-300 rounded-lg p-2" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Link (Button URL)</label>
              <input type="text" name="accountBannerLink" defaultValue={initialData?.accountBannerLink || "/"} className="w-full border border-slate-300 rounded-lg p-2" placeholder="/category/electronics" />
            </div>
          </div>
          <div>
            <ImageDropzone 
              name="accountBannerImage" 
              label="Banner Image" 
              description="The image shown on the right side."
              initialImageUrl={initialData?.accountBannerImageUrl} 
            />
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-slate-100 flex justify-end">
        <button type="submit" disabled={loading} className="bg-[#f97316] text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-600 flex items-center gap-2 transition-all shadow-md disabled:opacity-50">
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <UploadCloud className="h-5 w-5" />}
          {loading ? "Saving..." : "Save Media Assets"}
        </button>
      </div>
    </form>
  );
}