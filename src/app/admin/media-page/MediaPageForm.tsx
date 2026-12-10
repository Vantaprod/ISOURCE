"use client";

import { useState, useRef } from "react";
import { updateMediaPageImages } from "@/app/actions/admin-content";
import { Loader2, UploadCloud, X, Image as ImageIcon } from "lucide-react";

// Reusable Drag & Drop Component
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
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
      // Sync the dropped file with the actual input
      if (fileInputRef.current) {
        fileInputRef.current.files = e.dataTransfer.files;
      }
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="font-bold text-slate-800 text-sm">{label}</h3>
        <p className="text-xs text-slate-500">{description}</p>
      </div>

      <div 
        className={`relative flex flex-col items-center justify-center w-full h-48 rounded-xl border-2 border-dashed transition-all duration-200 overflow-hidden ${
          isDragging ? "border-[#f97316] bg-orange-50" : "border-slate-300 bg-slate-50 hover:bg-slate-100"
        }`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          name={name} 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleFile(e.target.files[0]);
            }
          }}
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
            <UploadCloud className={`w-10 h-10 mb-3 ${isDragging ? "text-[#f97316]" : "text-slate-400"}`} />
            <p className="mb-1 text-sm font-semibold">Click to upload or drag and drop</p>
            <p className="text-xs text-slate-400">SVG, PNG, JPG or WebP (max. 5MB)</p>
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

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    // If an image preview was removed, we need to tell the backend to clear it.
    // The easiest way is to check if the input has no files but the initial data had a URL.

    const res = await updateMediaPageImages(formData);

    if (res.error) setMessage(`❌ ${res.error}`);
    else setMessage("✅ Images saved successfully!");
    
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
      {message && (
        <div className={`p-4 rounded-lg font-medium text-sm ${message.includes("✅") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="md:col-span-2">
          <ImageDropzone 
            name="heroImage" 
            label="1. Main Hero Banner (Homepage Top)" 
            description="The large banner image that appears at the very top of the homepage. Best size: 1920x600px."
            initialImageUrl={initialData?.heroImageUrl} 
          />
        </div>
        
        <div>
          <ImageDropzone 
            name="bundleImage" 
            label="2. Solar Bundle Deals Image" 
            description="Shown inside the dark promo card. Best format: WebP or PNG."
            initialImageUrl={initialData?.bundleImageUrl} 
          />
        </div>

        <div>
          <ImageDropzone 
            name="helpImage" 
            label="3. Need Help Choosing? Image" 
            description="Shown in the light promo card. Best format: WebP or PNG."
            initialImageUrl={initialData?.helpImageUrl} 
          />
        </div>
      </div>

      <div className="pt-6 border-t border-slate-100 flex justify-end">
        <button 
          type="submit" 
          disabled={loading} 
          className="bg-[#f97316] text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-600 flex items-center gap-2 transition-all shadow-md hover:shadow-lg disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <UploadCloud className="h-5 w-5" />}
          {loading ? "Saving..." : "Save Media Assets"}
        </button>
      </div>
    </form>
  );
}