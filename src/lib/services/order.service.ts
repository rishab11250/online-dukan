import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Order, type IOrder, type OrderStatus } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User, type UserRole } from "@/models/User";
import { calculateShippingFee } from "@/lib/format";
import { STOCK_RESTORE_STATUSES, validateTransition } from "@/lib/order-status";
import type { CheckoutInput } from "@/lib/validations/checkout.schema";
import { ServiceError } from "@/lib/services/errors";

export async function placeOrderFromCart(
  userId: string,
  shippingAddress: CheckoutInput
): Promise<{ id: string; orderNumber: string }> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    throw new ServiceError("Your cart is empty.", 400);
  }

  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] = [];
  const orderItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[] = [];

  try {
    for (const item of cart.items) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { new: true }
      ).lean();

      if (!updatedProduct) {
        const existing = await Product.findById(item.product).select("name stock isActive").lean();
        const reason = !existing || !existing.isActive
          ? "is no longer available"
          : `has only ${existing.stock} left in stock`;
        throw new ServiceError(
          `${existing?.name ?? "A product in your cart"} ${reason}.`,
          409
        );
      }

      decremented.push({ productId: updatedProduct._id, quantity: item.quantity });
      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: updatedProduct.images?.[0] ?? "/images/logo.webp",
        price: updatedProduct.price,
        variant: item.variant || "Standard",
        quantity: item.quantity,
      });
    }

    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingFee = calculateShippingFee(subtotal);
    const total = subtotal + shippingFee;
    const orderNumber = `OD-${Date.now().toString(36).toUpperCase()}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    const order = await Order.create({
      orderNumber,
      user: new mongoose.Types.ObjectId(userId),
      items: orderItems,
      shippingAddress,
      subtotal,
      shippingFee,
      total,
      paymentMethod: "COD",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          changedBy: new mongoose.Types.ObjectId(userId),
          role: "USER",
          note: "Order placed (Cash on Delivery)",
          changedAt: new Date(),
        },
      ],
    });

    await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });

    return { id: order._id.toString(), orderNumber: order.orderNumber };
  } catch (error) {
    // Roll back any stock decrements if an item failed or order creation threw
    await Promise.all(
      decremented.map((entry) =>
        Product.updateOne({ _id: entry.productId }, { $inc: { stock: entry.quantity } })
      )
    );
    throw error;
  }
}

export async function listUserOrders(userId: string, statusGroup?: string) {
  await connectToDatabase();
  const query: Record<string, unknown> = { user: userId };

  if (statusGroup === "active") {
    query.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (statusGroup === "delivered") {
    query.status = "DELIVERED";
  } else if (statusGroup === "cancelled") {
    query.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (statusGroup === "returns") {
    query.status = { $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"] };
  }

  return Order.find(query).sort({ createdAt: -1 }).lean();
}

export async function listAdminOrders(options: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(50, Math.max(1, options.limit ?? 15));

  const query: Record<string, unknown> = {};
  if (options.status && options.status !== "ALL") {
    query.status = options.status;
  }

  if (options.search?.trim()) {
    const term = options.search.trim();
    const matchingUsers = await User.find({
      $or: [
        { email: { $regex: term, $options: "i" } },
        { name: { $regex: term, $options: "i" } },
      ],
    })
      .select("_id")
      .lean();

    query.$or = [
      { orderNumber: { $regex: term, $options: "i" } },
      { user: { $in: matchingUsers.map((u) => u._id) } },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / limit);
  return {
    data: orders,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0,
    },
  };
}

export async function getOrderByIdForActor(
  orderId: string,
  actorId: string,
  actorRole: UserRole
) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;

  const order = await Order.findById(orderId)
    .populate("user", "name email")
    .lean();
  if (!order) return null;

  const ownerId =
    typeof order.user === "object" && order.user !== null && "_id" in order.user
      ? String((order.user as { _id: unknown })._id)
      : String(order.user);

  if (actorRole !== "ADMIN" && ownerId !== actorId) {
    return null;
  }

  return order;
}

export async function transitionOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  reason?: string;
}): Promise<IOrder> {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(params.orderId)) {
    throw new ServiceError("Invalid order ID.", 400);
  }

  const order = await Order.findById(params.orderId);
  if (!order) {
    throw new ServiceError("Order not found.", 404);
  }

  if (params.actorRole !== "ADMIN" && order.user.toString() !== params.actorId) {
    throw new ServiceError("You do not have permission to modify this order.", 403);
  }

  const check = validateTransition(
    order.status,
    params.nextStatus,
    params.actorRole,
    order.deliveredAt,
    params.reason
  );

  if (!check.valid) {
    throw new ServiceError(check.message, 409);
  }

  const now = new Date();
  const updateFields: Record<string, unknown> = {
    status: params.nextStatus,
  };
  if (params.nextStatus === "DELIVERED") {
    updateFields.deliveredAt = now;
  }

  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: params.nextStatus,
          changedBy: new mongoose.Types.ObjectId(params.actorId),
          role: params.actorRole,
          note: params.reason?.trim() || undefined,
          changedAt: now,
        },
      },
    },
    { new: true }
  );

  if (!updated) {
    throw new ServiceError(
      "Order status changed concurrently. Please refresh and try again.",
      409
    );
  }

  // Restore stock if cancelled, rejected, or returned
  if (STOCK_RESTORE_STATUSES.has(params.nextStatus)) {
    await Promise.all(
      updated.items.map((item) =>
        Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
      )
    );
  }

  // Record revenue ledger entry
  if (params.nextStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "SALE",
      amount: updated.total,
      createdAt: now,
    });
  } else if (params.nextStatus === "RETURNED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "REFUND",
      amount: -updated.total,
      createdAt: now,
    });
  }

  return updated;
}
