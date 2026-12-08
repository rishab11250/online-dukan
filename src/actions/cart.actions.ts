"use server";

import { getSessionUser } from "@/lib/auth-helpers";
import { cartSyncSchema } from "@/lib/validations/order.schema";
import { mergeUserCart, replaceUserCart } from "@/lib/services/cart.service";
import type { ActionResult, CartItemDTO } from "@/types/products";

export async function syncCartOnLoginAction(
  items: { productId: string; variant: string; quantity: number }[]
): Promise<ActionResult<CartItemDTO[]>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Not authenticated." };
  }

  const parsed = cartSyncSchema.safeParse({ items });
  if (!parsed.success) {
    return { success: false, message: "Invalid cart data." };
  }

  try {
    const merged = await mergeUserCart(user.id, parsed.data.items);
    return { success: true, message: "Cart synced.", data: merged };
  } catch {
    return { success: false, message: "Failed to sync cart." };
  }
}

export async function saveCartAction(
  items: { productId: string; variant: string; quantity: number }[]
): Promise<ActionResult<CartItemDTO[]>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Not authenticated." };
  }

  const parsed = cartSyncSchema.safeParse({ items });
  if (!parsed.success) {
    return { success: false, message: "Invalid cart data." };
  }

  try {
    const saved = await replaceUserCart(user.id, parsed.data.items);
    return { success: true, message: "Cart saved.", data: saved };
  } catch {
    return { success: false, message: "Failed to save cart." };
  }
}
