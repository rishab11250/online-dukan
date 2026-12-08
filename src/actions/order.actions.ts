"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout.schema";
import { orderStatusUpdateSchema } from "@/lib/validations/order.schema";
import {
  placeOrderFromCart,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { ServiceError } from "@/lib/services/errors";
import type { OrderStatus } from "@/models/Order";
import type { ActionResult } from "@/types/products";

export async function placeOrderAction(
  input: CheckoutInput
): Promise<ActionResult<{ orderId: string }>> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please log in to place an order." };
  }

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the shipping address errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdOrderId = "";
  try {
    const created = await placeOrderFromCart(user.id, parsed.data);
    createdOrderId = created.id;
    revalidatePath("/orders");
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
  } catch (error) {
    return {
      success: false,
      message: error instanceof ServiceError ? error.message : "Could not place order.",
    };
  }

  redirect(`/orders/${createdOrderId}/success`);
}

export async function updateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  reason?: string
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = orderStatusUpdateSchema.safeParse({ status: nextStatus, reason });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid status update payload.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await transitionOrderStatus({
      orderId,
      nextStatus: parsed.data.status,
      actorId: user.id,
      actorRole: user.role,
      reason: parsed.data.reason,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);

    return { success: true, message: `Order updated to ${parsed.data.status}.` };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof ServiceError ? error.message : "Failed to update order status.",
    };
  }
}
