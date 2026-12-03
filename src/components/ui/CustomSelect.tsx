"use client";

import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";

interface Props {
  name: string;
  options: { label: string, value: string }[];
  defaultValue?: string;
}

export function CustomSelect({ name, options, defaultValue, onChange }: Props & { onChange?: (val: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState(defaultValue || options[0]?.value || "");

  const selectedLabel = options.find(o => o.value === selected)?.label || "Select...";

  return (
    <div className="relative">
      <input type="hidden" name={name} value={selected} />
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-10 flex items-center justify-between border border-slate-300 rounded-lg px-3 text-sm bg-white focus:ring-2 focus:ring-[#f97316] transition-all"
      >
        <span className="text-slate-900">{selectedLabel}</span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-20 overflow-hidden py-1 max-h-60 overflow-y-auto">
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setSelected(opt.value);
                  if (onChange) onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm transition-colors ${
                  selected === opt.value 
                    ? "bg-[#f97316]/10 text-[#f97316] font-medium" 
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {opt.label}
                {selected === opt.value && <Check className="h-4 w-4" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}