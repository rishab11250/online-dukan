import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import type { CartItemDTO } from "@/types/products";

export type IncomingCartItem = {
  productId: string;
  variant?: string;
  quantity: number;
};

type PopulatedCartItem = {
  product: {
    _id: mongoose.Types.ObjectId;
    name: string;
    price: number;
    images: string[];
    stock: number;
    isActive: boolean;
  } | null;
  variant: string;
  quantity: number;
};

function toCartDTOs(items: PopulatedCartItem[]): CartItemDTO[] {
  const result: CartItemDTO[] = [];
  for (const item of items) {
    if (!item.product || !item.product.isActive || item.product.stock <= 0) continue;
    const qty = Math.min(Math.max(1, item.quantity), item.product.stock);
    result.push({
      productId: item.product._id.toString(),
      name: item.product.name,
      price: item.product.price,
      image: item.product.images?.[0] ?? "/images/logo.webp",
      variant: item.variant || "Standard",
      quantity: qty,
      stock: item.product.stock,
    });
  }
  return result;
}

export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId })
    .populate("items.product", "name price images stock isActive")
    .lean();

  if (!cart) return [];
  return toCartDTOs(cart.items as unknown as PopulatedCartItem[]);
}

export async function mergeUserCart(
  userId: string,
  incomingItems: IncomingCartItem[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();

  const existingCart = await Cart.findOne({ user: userId }).lean();
  const mergedMap = new Map<string, { productId: string; variant: string; quantity: number }>();

  if (existingCart) {
    for (const item of existingCart.items) {
      const pid = item.product.toString();
      const variant = item.variant || "Standard";
      const key = `${pid}::${variant}`;
      mergedMap.set(key, { productId: pid, variant, quantity: item.quantity });
    }
  }

  for (const item of incomingItems) {
    if (!mongoose.Types.ObjectId.isValid(item.productId)) continue;
    const variant = item.variant || "Standard";
    const key = `${item.productId}::${variant}`;
    const prev = mergedMap.get(key);
    const qty = Math.max(1, Math.floor(item.quantity));
    if (prev) {
      prev.quantity += qty;
    } else {
      mergedMap.set(key, { productId: item.productId, variant, quantity: qty });
    }
  }

  return saveValidatedCart(userId, [...mergedMap.values()]);
}

export async function replaceUserCart(
  userId: string,
  incomingItems: IncomingCartItem[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const deduped = new Map<string, { productId: string; variant: string; quantity: number }>();
  for (const item of incomingItems) {
    if (!mongoose.Types.ObjectId.isValid(item.productId)) continue;
    const variant = item.variant || "Standard";
    const key = `${item.productId}::${variant}`;
    const prev = deduped.get(key);
    const qty = Math.max(1, Math.floor(item.quantity));
    if (prev) {
      prev.quantity += qty;
    } else {
      deduped.set(key, { productId: item.productId, variant, quantity: qty });
    }
  }

  return saveValidatedCart(userId, [...deduped.values()]);
}

async function saveValidatedCart(
  userId: string,
  items: { productId: string; variant: string; quantity: number }[]
): Promise<CartItemDTO[]> {
  const productIds = [...new Set(items.map((i) => i.productId))];
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
    stock: { $gt: 0 },
  })
    .select("name price images stock isActive")
    .lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const dbItems: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[] = [];
  const dtos: CartItemDTO[] = [];

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product) continue;
    const qty = Math.min(Math.max(1, item.quantity), product.stock);
    dbItems.push({
      product: new mongoose.Types.ObjectId(item.productId),
      variant: item.variant,
      quantity: qty,
    });
    dtos.push({
      productId: product._id.toString(),
      name: product.name,
      price: product.price,
      image: product.images?.[0] ?? "/images/logo.webp",
      variant: item.variant,
      quantity: qty,
      stock: product.stock,
    });
  }

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: dbItems } },
    { upsert: true, new: true }
  );

  return dtos;
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectToDatabase();
  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
}
