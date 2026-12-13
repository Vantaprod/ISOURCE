"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface Option {
  value: string;
  label: string;
}

interface CustomSelectProps {
  name: string;
  options: Option[];
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
}

export function CustomSelect({ name, options, defaultValue = "", placeholder = "Select...", required }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState(defaultValue);

  const selectedLabel = options.find(o => o.value === selected)?.label || placeholder;

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center px-4 py-2.5 border border-slate-300 rounded-lg bg-white text-left focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent text-sm text-slate-900"
      >
        <span className={selected ? "text-slate-900" : "text-slate-500"}>
          {selectedLabel}
        </span>
        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>
      <input type="hidden" name={name} value={selected} required={required} />

      {isOpen && (
        <ul className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-auto">
          {options.map((opt) => (
            <li
              key={opt.value}
              onClick={() => {
                setSelected(opt.value);
                setIsOpen(false);
              }}
              className="px-4 py-2.5 text-sm text-slate-700 cursor-pointer hover:bg-slate-50 hover:text-[#f97316]"
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}