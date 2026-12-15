"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

interface Option {
  value: string;
  label: string;
}

interface CustomSelectProps {
  name?: string;
  options: Option[];
  defaultValue?: string;
  value?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

export function CustomSelect({
  name,
  options,
  defaultValue = "",
  value,
  placeholder = "Select...",
  required,
  disabled,
  className,
  onChange,
}: CustomSelectProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const selected = isControlled ? value : internalValue;
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const selectedLabel = options.find((o) => o.value === selected)?.label || placeholder;

  function pick(nextValue: string) {
    if (disabled) return;
    if (!isControlled) setInternalValue(nextValue);
    setIsOpen(false);
    if (onChange) {
      onChange({ target: { value: nextValue } } as React.ChangeEvent<HTMLSelectElement>);
    }
  }

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((v) => !v)}
        className={
          className
            ? `${className} w-full flex justify-between items-center text-left`
            : "w-full flex justify-between items-center px-4 py-2.5 border border-slate-300 rounded-lg bg-white text-left focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent text-sm text-slate-900"
        }
      >
        <span className={selected ? "" : "text-slate-500"}>{selectedLabel}</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {name && <input type="hidden" name={name} value={selected} required={required} />}

      {isOpen && !disabled && (
        <ul className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-auto">
          {options.map((opt) => (
            <li
              key={opt.value}
              onClick={() => pick(opt.value)}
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