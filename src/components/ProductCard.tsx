"use client";

import Link from "next/link";
import { Heart, Minus, Plus, ShoppingCart, Star } from "lucide-react";
import ProductImage from "@/components/ProductImage";
import type { ProductDTO } from "@/types/products";
import { formatCurrency } from "@/lib/format";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartActions } from "@/hooks/useCartActions";

type ProductCardProps = {
  data: ProductDTO;
};

export default function ProductCard({ data }: ProductCardProps) {
  const {
    items,
    hasHydrated: cartHydrated,
    addItem,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  } = useCartActions();
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);

  const wishlisted = wishlistHydrated && wishlistIds.includes(data.id);
  const defaultVariant = data.variants[0]?.value ?? "Standard";
  const inStock = data.isActive && data.stock > 0;
  const cartItem = cartHydrated
    ? items.find((i) => i.productId === data.id && i.variant === defaultVariant)
    : undefined;
  const cartQty = cartItem?.quantity ?? 0;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="relative overflow-hidden rounded-xl bg-slate-100">
          <Link href={`/products/${data.id}`} className="block">
            <ProductImage
              src={data.image}
              alt={data.name}
              className="h-52 w-full object-cover transition duration-300 group-hover:scale-105"
            />
          </Link>
          <button
            type="button"
            onClick={() => toggleWishlist(data.id)}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className="absolute top-2.5 right-2.5 rounded-full bg-white/90 p-2 text-slate-600 shadow-sm backdrop-blur transition hover:text-rose-600"
          >
            <Heart
              className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`}
            />
          </button>
        </div>

        <div className="mt-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
              {data.category}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-amber-600">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {data.rating.toFixed(1)}
              <span className="text-slate-400">({data.numReviews})</span>
            </span>
          </div>

          <Link href={`/products/${data.id}`} className="block">
            <h2 className="line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-amber-700">
              {data.name}
            </h2>
          </Link>
          <p className="line-clamp-2 text-xs text-slate-500">{data.description}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div>
          <p className="text-lg font-bold text-slate-900">{formatCurrency(data.price)}</p>
          <p className={`text-xs font-medium ${inStock ? "text-emerald-600" : "text-rose-600"}`}>
            {inStock ? `${data.stock} in stock` : "Out of stock"}
          </p>
        </div>

        {cartQty > 0 ? (
          <div className="inline-flex items-center rounded-full border border-slate-300 bg-white px-1 py-0.5">
            <button
              type="button"
              onClick={() =>
                cartQty === 1
                  ? removeItem(data.id, defaultVariant)
                  : decreaseQuantity(data.id, defaultVariant)
              }
              aria-label="Decrease quantity"
              className="rounded-full p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-7 text-center text-xs font-semibold text-slate-900">
              {cartQty}
            </span>
            <button
              type="button"
              disabled={cartQty >= data.stock}
              onClick={() => increaseQuantity(data.id, defaultVariant)}
              aria-label="Increase quantity"
              className="rounded-full p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!inStock}
            onClick={() =>
              addItem({
                productId: data.id,
                name: data.name,
                price: data.price,
                image: data.image,
                variant: defaultVariant,
                stock: data.stock,
                quantity: 1,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add
          </button>
        )}
      </div>
    </article>
  );
}
