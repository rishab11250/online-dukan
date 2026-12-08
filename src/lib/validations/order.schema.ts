import { z } from "zod";
import { ORDER_STATUSES } from "@/models/Order";

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  reason: z.string().trim().max(300).optional(),
});

export const cartItemInputSchema = z.object({
  productId: z.string().trim().min(1),
  variant: z.string().trim().default("Standard"),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const cartSyncSchema = z.object({
  items: z.array(cartItemInputSchema),
});

export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
export type CartSyncInput = z.infer<typeof cartSyncSchema>;
