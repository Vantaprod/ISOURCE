"use client";

import { useState, useMemo, useEffect } from "react";
import { Search, ChevronDown, ChevronRight, ChevronLeft, Check } from "lucide-react";

interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
}

interface Props {
  name: string;
  categories: CategoryNode[];
  defaultValue?: string;
  onChange?: (slug: string) => void;
}

export function CategorySelector({ name, categories, defaultValue, onChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [currentParentId, setCurrentParentId] = useState<string | null>(null);
  const [selected, setSelected] = useState(defaultValue || "");

  // If defaultValue changes from outside, update internal state
  useEffect(() => {
    setSelected(defaultValue || "");
  }, [defaultValue]);

  const currentCategories = useMemo(() => {
    if (search) return categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));
    return categories.filter(c => c.parentId === currentParentId);
  }, [categories, currentParentId, search]);

  const selectedName = categories.find(c => c.slug === selected)?.name || "Select a category";

  const handleSelect = (cat: CategoryNode) => {
    const hasChildren = categories.some(c => c.parentId === cat.id);
    
    if (hasChildren) {
      setCurrentParentId(cat.id);
      setSearch("");
    } else {
      setSelected(cat.slug);
      if (onChange) onChange(cat.slug);
      setIsOpen(false);
      setCurrentParentId(null);
      setSearch("");
    }
  };

  return (
    <div className="relative">
      <input type="hidden" name={name} value={selected} required />
      
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-11 flex items-center justify-between rounded-lg border border-slate-300 px-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#f97316] transition-all"
      >
        <span className={selected ? "text-slate-900" : "text-slate-500"}>{selectedName}</span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-20 overflow-hidden flex flex-col max-h-80">
            
            <div className="p-2 border-b border-slate-100 shrink-0">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search all categories..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-9 pl-8 pr-3 text-sm bg-slate-50 border-none rounded-lg focus:ring-0 focus:outline-none"
                />
              </div>
            </div>

            {!search && currentParentId && (
              <button
                type="button"
                onClick={() => {
                  const parent = categories.find(c => c.id === currentParentId);
                  setCurrentParentId(parent?.parentId || null);
                }}
                className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border-b border-slate-100 shrink-0"
              >
                <ChevronLeft className="h-4 w-4" /> Back
              </button>
            )}

            <div className="overflow-y-auto p-1 flex-1">
              {currentCategories.length === 0 ? (
                <p className="p-3 text-sm text-slate-500 text-center">No categories found.</p>
              ) : (
                currentCategories.map((cat) => {
                  const hasChildren = categories.some(c => c.parentId === cat.id);
                  const isSelected = selected === cat.slug;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelect(cat)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors group ${
                        isSelected ? "bg-[#f97316]/10 text-[#f97316] font-medium" : "text-slate-700 hover:bg-slate-50 hover:text-[#f97316]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {isSelected && <Check className="h-4 w-4" />}
                        {cat.name}
                      </span>
                      {hasChildren && !search && (
                        <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-[#f97316] transition-colors" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}