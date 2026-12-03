"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Loader2 } from "lucide-react";

export function DashboardFilters({ currentRange }: { currentRange: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const ranges = [
    { label: "7 Days", value: "7days" },
    { label: "30 Days", value: "30days" },
    { label: "90 Days", value: "90days" },
    { label: "1 Year", value: "1year" }
  ];

  const handleFilter = (value: string) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("range", value);
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2">
      {isPending && <Loader2 className="h-4 w-4 text-[#f97316] animate-spin mr-2" />}
      {ranges.map((r) => (
        <button
          key={r.value}
          onClick={() => handleFilter(r.value)}
          disabled={isPending}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
            currentRange === r.value 
              ? "bg-[#f97316] text-white shadow-sm" 
              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
          }`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}