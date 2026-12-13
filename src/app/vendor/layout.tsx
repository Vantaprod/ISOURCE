"use client";

import { usePathname } from "next/navigation";
import { VendorSidebar } from "@/components/vendor/VendorSidebar";

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  if (pathname === "/vendor/sign-in") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <VendorSidebar />
      {/* Added p-6 md:p-8 for breathing room */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}