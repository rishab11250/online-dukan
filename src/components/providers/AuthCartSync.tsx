"use client";

import { SessionProvider, useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

function CartSyncEffect() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const setItems = useCartStore((s) => s.setItems);
  const syncedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.id || !hasHydrated) {
      if (status === "unauthenticated") {
        syncedUserIdRef.current = null;
      }
      return;
    }

    if (syncedUserIdRef.current === session.user.id) return;
    syncedUserIdRef.current = session.user.id;

    const localItems = useCartStore.getState().items;

    fetch("/api/cart?mode=merge", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: localItems.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        })),
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.success && Array.isArray(payload.data)) {
          setItems(payload.data);
        }
      })
      .catch(() => {
        // Keep local cart if sync fails transiently
      });
  }, [status, session?.user?.id, hasHydrated, setItems]);

  return null;
}

export default function AuthCartSync({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartSyncEffect />
      {children}
    </SessionProvider>
  );
}
