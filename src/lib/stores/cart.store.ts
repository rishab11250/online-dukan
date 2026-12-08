"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types/products";

type AddCartItemInput = Omit<CartItemDTO, "quantity"> & { quantity?: number };

type CartState = {
  items: CartItemDTO[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setItems: (items: CartItemDTO[]) => void;
  addItem: (item: AddCartItemInput) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setItems: (items) => set({ items }),
      addItem: (incoming) =>
        set((state) => {
          if (incoming.stock <= 0) return state;
          const variant = incoming.variant || "Standard";
          const addQty = Math.max(1, incoming.quantity ?? 1);
          const existingIndex = state.items.findIndex(
            (i) => i.productId === incoming.productId && i.variant === variant
          );

          if (existingIndex > -1) {
            const updated = [...state.items];
            const current = updated[existingIndex];
            updated[existingIndex] = {
              ...current,
              stock: incoming.stock,
              price: incoming.price,
              quantity: Math.min(current.quantity + addQty, incoming.stock),
            };
            return { items: updated };
          }

          return {
            items: [
              ...state.items,
              {
                ...incoming,
                variant,
                quantity: Math.min(addQty, incoming.stock),
              },
            ],
          };
        }),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        })),
      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: Math.min(i.quantity + 1, i.stock) }
              : i
          ),
        })),
      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: Math.max(1, i.quantity - 1) }
              : i
          ),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "online-dukan-cart",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export async function syncCartToServer(items: CartItemDTO[]) {
  try {
    await fetch("/api/cart?mode=replace", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        })),
      }),
    });
  } catch {
    // Ignore transient network errors; local store remains responsive
  }
}
