"use client";

import { usePathname } from "next/navigation";

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  if (pathname === "/vendor/sign-in") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="container mx-auto p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}