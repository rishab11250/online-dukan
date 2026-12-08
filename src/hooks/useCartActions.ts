"use client";

import { useSession } from "next-auth/react";
import { useCallback } from "react";
import { syncCartToServer, useCartStore } from "@/lib/stores/cart.store";
import type { CartItemDTO } from "@/types/products";

export function useCartActions() {
  const { status } = useSession();
  const store = useCartStore();

  const persistIfAuthenticated = useCallback(() => {
    if (status === "authenticated") {
      const latestItems = useCartStore.getState().items;
      void syncCartToServer(latestItems);
    }
  }, [status]);

  const addItem = useCallback(
    (item: Omit<CartItemDTO, "quantity"> & { quantity?: number }) => {
      store.addItem(item);
      persistIfAuthenticated();
    },
    [store, persistIfAuthenticated]
  );

  const removeItem = useCallback(
    (productId: string, variant: string) => {
      store.removeItem(productId, variant);
      persistIfAuthenticated();
    },
    [store, persistIfAuthenticated]
  );

  const increaseQuantity = useCallback(
    (productId: string, variant: string) => {
      store.increaseQuantity(productId, variant);
      persistIfAuthenticated();
    },
    [store, persistIfAuthenticated]
  );

  const decreaseQuantity = useCallback(
    (productId: string, variant: string) => {
      store.decreaseQuantity(productId, variant);
      persistIfAuthenticated();
    },
    [store, persistIfAuthenticated]
  );

  const clearCart = useCallback(() => {
    store.clearCart();
    persistIfAuthenticated();
  }, [store, persistIfAuthenticated]);

  return {
    items: store.items,
    hasHydrated: store.hasHydrated,
    addItem,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  };
}
