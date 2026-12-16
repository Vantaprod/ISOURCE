"use client";

import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { ToastProvider } from "@/context/ToastContext";
import { TermsGate } from "@/components/TermsGate";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <CartProvider>
        <WishlistProvider>
          {children}
          <TermsGate />
        </WishlistProvider>
      </CartProvider>
    </ToastProvider>
  );
}