"use client";

import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { ToastProvider } from "@/context/ToastContext";
import { TermsGate } from "@/components/TermsGate";
import type { Policy } from "@/lib/policies-shared";

export function Providers({
  children,
  termsPolicy,
}: {
  children: React.ReactNode;
  termsPolicy?: Policy;
}) {
  return (
    <ToastProvider>
      <CartProvider>
        <WishlistProvider>
          {children}
          <TermsGate termsPolicy={termsPolicy} />
        </WishlistProvider>
      </CartProvider>
    </ToastProvider>
  );
}