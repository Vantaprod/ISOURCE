"use client";

import { usePathname } from "next/navigation";
import { VendorSidebar } from "./VendorSidebar";

export function VendorShell({
  children,
  user,
  vendor,
}: {
  children: React.ReactNode;
  user: any;
  vendor: any;
}) {
  const pathname = usePathname();

  if (pathname === "/vendor/sign-in") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <VendorSidebar user={user} vendor={vendor} />
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}