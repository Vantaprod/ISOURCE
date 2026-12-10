"use client";

import { useState, useRef } from "react";
import { uploadHeroSlide, deleteHeroSlide } from "@/app/actions/admin-hero";
import { Loader2, UploadCloud, Trash2 } from "lucide-react";

export function HeroSlidesManager({ initialSlides }: { initialSlides: any[] }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    const res = await uploadHeroSlide(formData);

    if (res.error) {
      setMessage(`❌ ${res.error}`);
    } else {
      setMessage("✅ Slide uploaded successfully!");
      setPreview(null);
      form.reset();
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this slide?")) return;
    setLoading(true);
    await deleteHeroSlide(id);
    setLoading(false);
  }

  return (
    <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm mb-12">
      <div className="mb-6">
        <h2 className="text-xl font-extrabold text-slate-900">Homepage Hero Slider</h2>
        <p className="text-sm text-slate-500">Manage the rotating banners at the very top of the homepage.</p>
      </div>

      {message && <div className={`p-3 mb-6 text-sm rounded-lg font-medium ${message.includes("✅") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{message}</div>}

      {/* Existing Slides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {initialSlides.map((slide) => (
          <div key={slide.id} className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-50 aspect-[2/1]">
            <img src={slide.imageUrl} alt={slide.title || "Slide"} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4">
              <div>
                <p className="text-white font-bold">{slide.title || "No Title"}</p>
                <p className="text-gray-300 text-xs line-clamp-1">{slide.subtitle}</p>
              </div>
              <button 
                onClick={() => handleDelete(slide.id)}
                disabled={loading}
                className="self-end bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {initialSlides.length === 0 && (
          <div className="col-span-full p-8 text-center text-slate-400 border-2 border-dashed rounded-xl">
            No hero slides currently active.
          </div>
        )}
      </div>

      {/* Upload New Slide */}
      <div className="pt-6 border-t border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4">Add New Slide</h3>
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Image Dropzone */}
            <div 
              className="h-32 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 cursor-pointer overflow-hidden relative"
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                name="image" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    setPreview(URL.createObjectURL(e.target.files[0]));
                  }
                }}
              />
              {preview ? (
                <img src={preview} className="w-full h-full object-cover absolute inset-0" />
              ) : (
                <>
                  <UploadCloud className="h-6 w-6 text-slate-400 mb-2" />
                  <span className="text-xs font-semibold text-slate-500">Upload Image</span>
                </>
              )}
            </div>

            <div className="space-y-3">
              <input type="text" name="title" placeholder="Title (e.g. Shop Chocolates)" required className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
              <input type="text" name="subtitle" placeholder="Subtitle (e.g. Discover best deals)" className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
              <input type="text" name="link" placeholder="Link (e.g. /category/chocolates)" required className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="bg-[#f97316] text-white px-6 py-2.5 rounded-lg font-bold hover:bg-orange-600 text-sm flex items-center gap-2">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Uploading..." : "Add Slide"}
          </button>
        </form>
      </div>
    </div>
  );
}