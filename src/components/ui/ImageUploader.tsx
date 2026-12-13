"use client";

import { useRef, useState } from "react";
import { UploadCloud, X, Image as ImageIcon, ChevronLeft, ChevronRight } from "lucide-react";

interface ImageUploaderProps {
  name: string;
  maxImages?: number;
}

export function ImageUploader({ name, maxImages = 8 }: ImageUploaderProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Convert File[] to a DataTransfer object so the hidden input stays in sync
  const syncInput = (newFiles: File[]) => {
    if (!fileInputRef.current) return;
    const dt = new DataTransfer();
    newFiles.forEach((f) => dt.items.add(f));
    fileInputRef.current.files = dt.files;
  };

  const handleFiles = (newFiles: FileList | File[]) => {
    const combined = [...files, ...Array.from(newFiles)].slice(0, maxImages);
    setFiles(combined);
    syncInput(combined);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (idx: number) => {
    const next = files.filter((_, i) => i !== idx);
    setFiles(next);
    syncInput(next);
  };

  const moveFile = (from: number, to: number) => {
    if (to < 0 || to >= files.length) return;
    const next = [...files];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setFiles(next);
    syncInput(next);
  };

  // Drag-to-reorder handlers on the thumbnails
  const handleThumbDragStart = (idx: number) => setDraggedIndex(idx);
  const handleThumbDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === idx) return;
    moveFile(draggedIndex, idx);
    setDraggedIndex(idx);
  };
  const handleThumbDragEnd = () => setDraggedIndex(null);

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        name={name}
        multiple
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) handleFiles(e.target.files);
        }}
      />

      {/* Thumbnails (sortable) */}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {files.map((file, idx) => {
            const url = URL.createObjectURL(file);
            const isCover = idx === 0;

            return (
              <div
                key={idx}
                draggable
                onDragStart={() => handleThumbDragStart(idx)}
                onDragOver={(e) => handleThumbDragOver(e, idx)}
                onDragEnd={handleThumbDragEnd}
                className={
                  "relative group w-24 h-24 rounded-lg overflow-hidden border-2 cursor-grab active:cursor-grabbing transition-all " +
                  (isCover ? "border-[#f97316] ring-2 ring-orange-100" : "border-slate-200 hover:border-slate-300")
                }
              >
                <img src={url} alt={file.name} className="w-full h-full object-cover pointer-events-none" />

                {isCover && (
                  <span className="absolute top-1 left-1 bg-[#f97316] text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                    COVER
                  </span>
                )}

                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="absolute top-1 right-1 bg-white/90 text-red-500 p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                >
                  <X className="h-3 w-3" />
                </button>

                {/* Move left/right arrows (visible on hover) */}
                <div className="absolute bottom-1 left-1 right-1 flex justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => moveFile(idx, idx - 1)}
                    disabled={idx === 0}
                    className="bg-white/90 text-slate-700 p-1 rounded shadow-sm hover:bg-white disabled:opacity-30"
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveFile(idx, idx + 1)}
                    disabled={idx === files.length - 1}
                    className="bg-white/90 text-slate-700 p-1 rounded shadow-sm hover:bg-white disabled:opacity-30"
                  >
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dropzone */}
      {files.length < maxImages && (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={
            "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center " +
            (dragActive ? "border-[#f97316] bg-orange-50" : "border-slate-300 bg-slate-50 hover:bg-slate-100")
          }
        >
          <div className="bg-white p-3 rounded-full shadow-sm mb-3">
            <UploadCloud className="h-6 w-6 text-slate-400" />
          </div>
          <p className="text-sm font-bold text-slate-700">Click to upload or drag and drop</p>
          <p className="text-xs text-slate-500 mt-1">PNG, JPG or WEBP (max {maxImages} images)</p>
          <p className="text-xs font-semibold text-[#f97316] mt-2">{files.length} / {maxImages} uploaded</p>
        </div>
      )}

      {/* Hint */}
      {files.length > 1 && (
        <p className="text-xs text-slate-500 flex items-center gap-1">
          <ImageIcon className="h-3 w-3" />
          Drag thumbnails to reorder. The first image (marked <span className="font-bold text-[#f97316]">COVER</span>) is what customers see in search and listings.
        </p>
      )}
    </div>
  );
}