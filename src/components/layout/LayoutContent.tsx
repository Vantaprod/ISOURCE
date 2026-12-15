"use client";

import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { Footer } from "./Footer";
import type { SessionPayload } from "@/lib/session";

export function LayoutContent({
  children,
  isDashboard,
  user,
}: {
  children: React.ReactNode;
  isDashboard: boolean;
  user: SessionPayload | null;
}) {
  const pathname = usePathname();

  const isAuthPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/sign-in" ||
    pathname === "/vendor/sign-in";
  const isAdminPage = pathname.startsWith("/admin");
  const isVendorPage = pathname.startsWith("/vendor");
  const isTrackPage = pathname.startsWith("/track");
  const isAccountPage = pathname.startsWith("/account");
  const isSellPage = pathname === "/sell";

  const hideChrome =
    isDashboard ||
    isAuthPage ||
    isAdminPage ||
    isVendorPage ||
    isTrackPage ||
    isAccountPage ||
    isSellPage;

  return (
    <>
      {!hideChrome && <Header user={user} />}
      <main className="min-h-screen">{children}</main>
      {!hideChrome && <Footer />}
    </>
  );
}