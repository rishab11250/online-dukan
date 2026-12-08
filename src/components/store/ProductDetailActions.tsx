"use client";

import { useState } from "react";
import { Check, Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import type { ProductDTO } from "@/types/products";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function ProductDetailActions({ product }: { product: ProductDTO }) {
  const { addItem } = useCartActions();
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);

  const [selectedVariant, setSelectedVariant] = useState(
    product.variants[0]?.value ?? "Standard"
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const wishlisted = wishlistHydrated && wishlistIds.includes(product.id);
  const inStock = product.isActive && product.stock > 0;

  function handleAddToCart() {
    if (!inStock) return;
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      variant: selectedVariant,
      stock: product.stock,
      quantity,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  return (
    <div className="mt-6 space-y-5">
      {product.variants.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {product.variants[0].name}
          </p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <button
                key={v.value}
                type="button"
                onClick={() => setSelectedVariant(v.value)}
                className={`rounded-xl border px-3.5 py-1.5 text-sm font-medium transition ${
                  selectedVariant === v.value
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
                }`}
              >
                {v.value}
              </button>
            ))}
          </div>
        </div>
      )}

      {inStock && (
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-700">Quantity</span>
          <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="p-2 text-slate-600 hover:text-slate-900"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-8 text-center text-sm font-semibold">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
              aria-label="Increase quantity"
              className="p-2 text-slate-600 hover:text-slate-900"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!inStock}
          onClick={handleAddToCart}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {addedFeedback ? (
            <>
              <Check className="h-4 w-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              {inStock ? "Add to Cart" : "Out of Stock"}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
            wishlisted
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
          {wishlisted ? "Saved" : "Wishlist"}
        </button>
      </div>
    </div>
  );
}
