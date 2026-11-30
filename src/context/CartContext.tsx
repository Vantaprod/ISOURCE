"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type CartLine = { productId?: string; bundleId?: string; variantId?: string; qty: number; };

interface CartCtx {
  lines: CartLine[];
  ready: boolean;
  itemCount: number;
  add: (productId: string, qty?: number, variantId?: string) => void;
  addBundle: (bundleId: string, qty?: number) => void;
  remove: (id: string, variantId?: string) => void;
  setQty: (id: string, qty: number, variantId?: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartCtx | null>(null);
const STORAGE_KEY = "isource.cart.v2";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setLines(parsed);
      }
    } catch (e) {
      console.error("Failed to parse cart", e);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    }
  }, [lines, ready]);

  // The badge must show the TOTAL quantity of all items (e.g., 7)
  const itemCount = lines.reduce((sum, line) => sum + line.qty, 0);

  const add = (productId: string, qty = 1, variantId?: string) => {
    setLines(prev => {
      const existing = prev.find(l => l.productId === productId && l.variantId === variantId);
      if (existing) {
        return prev.map(l => l === existing ? { ...l, qty: l.qty + qty } : l);
      }
      return [...prev, { productId, variantId, qty }];
    });
  };

  const addBundle = (bundleId: string, qty = 1) => {
    setLines(prev => {
      const existing = prev.find(l => l.bundleId === bundleId);
      if (existing) {
        return prev.map(l => l === existing ? { ...l, qty: l.qty + qty } : l);
      }
      return [...prev, { bundleId, qty }];
    });
  };

  const remove = (id: string, variantId?: string) => {
    setLines(prev => prev.filter(l => {
      if (l.productId === id && l.variantId === variantId) return false;
      if (l.bundleId === id) return false;
      return true;
    }));
  };

  const setQty = (id: string, qty: number, variantId?: string) => {
    if (qty <= 0) return remove(id, variantId);
    setLines(prev => prev.map(l => {
      if (l.productId === id && l.variantId === variantId) return { ...l, qty };
      if (l.bundleId === id) return { ...l, qty };
      return l;
    }));
  };

  const clear = () => setLines([]);

  return (
    <CartContext.Provider value={{ lines, ready, itemCount, add, addBundle, remove, setQty, clear }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}