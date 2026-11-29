"use client";

import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function LayoutContent({ children, isDashboard }: { children: React.ReactNode, isDashboard: boolean }) {
  const pathname = usePathname();
  
  // Hide header/footer on auth pages
  const isAuthPage = pathname === "/login" || pathname === "/register" || pathname === "/sign-in";
  const isAdminPage = pathname.startsWith("/admin");
  const isVendorPage = pathname.startsWith("/vendor");`r`n  const isTrackPage = pathname.startsWith("/track");
  const hideChrome = isDashboard || isAuthPage || isAdminPage || isVendorPage || isTrackPage;

  return (
    <>
      {!hideChrome && <Header user={null} />}
      <main className="min-h-screen">{children}</main>
      {!hideChrome && <Footer />}
    </>
  );
}