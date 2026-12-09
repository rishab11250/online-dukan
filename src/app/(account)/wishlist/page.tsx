"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartActions } from "@/hooks/useCartActions";
import ProductImage from "@/components/ProductImage";
import { formatCurrency } from "@/lib/format";
import type { ProductDTO } from "@/types/products";

export default function WishlistPage() {
  const productIds = useWishlistStore((s) => s.productIds);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const removeItem = useWishlistStore((s) => s.removeItem);
  const { addItem } = useCartActions();

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loadedKey, setLoadedKey] = useState<string>("");

  const idsKey = productIds.join(",");

  useEffect(() => {
    if (!hasHydrated || productIds.length === 0) return;

    let cancelled = false;
    Promise.all(
      productIds.map((id) =>
        fetch(`/api/products/${encodeURIComponent(id)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((res) => (res?.success ? (res.data as ProductDTO) : null))
          .catch(() => null)
      )
    ).then((results) => {
      if (!cancelled) {
        setProducts(results.filter((p): p is ProductDTO => p !== null));
        setLoadedKey(idsKey);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, productIds, idsKey]);

  const displayedProducts = productIds.length === 0 ? [] : products;
  const loading = hasHydrated && productIds.length > 0 && loadedKey !== idsKey;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>
        <p className="mt-1 text-sm text-slate-600">
          Products you saved for later.
        </p>
      </div>

      {!hasHydrated || loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : displayedProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-800">
            Your wishlist is empty
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayedProducts.map((product) => {
            const inStock = product.isActive && product.stock > 0;
            return (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <Link href={`/products/${product.id}`}>
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="h-44 w-full rounded-xl bg-slate-100 object-cover"
                    />
                    <h2 className="mt-3 line-clamp-1 text-base font-semibold text-slate-900">
                      {product.name}
                    </h2>
                  </Link>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {formatCurrency(product.price)}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!inStock}
                    onClick={() =>
                      addItem({
                        productId: product.id,
                        name: product.name,
                        price: product.price,
                        image: product.image,
                        variant: product.variants[0]?.value ?? "Standard",
                        stock: product.stock,
                        quantity: 1,
                      })
                    }
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:bg-slate-300"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    {inStock ? "Move to Cart" : "Out of Stock"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(product.id)}
                    aria-label="Remove from wishlist"
                    className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
