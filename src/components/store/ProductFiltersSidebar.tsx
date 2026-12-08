"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { CategorySummary } from "@/lib/services/product.service";

type Props = {
  categories: CategorySummary[];
  brands: string[];
};

export default function ProductFiltersSidebar({ categories, brands }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") ?? "";
  const activeSubCategory = searchParams.get("subCategory") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  function buildUrl(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    for (const [k, v] of Object.entries(updates)) {
      if (!v) params.delete(k);
      else params.set(k, v);
    }
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  function applyPriceFilter(e: React.FormEvent) {
    e.preventDefault();
    router.push(
      buildUrl({
        minPrice: minPrice.trim() || null,
        maxPrice: maxPrice.trim() || null,
      })
    );
  }

  const selectedCatObj = categories.find(
    (c) => c.name.toLowerCase() === activeCategory.toLowerCase()
  );

  return (
    <aside className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
          Filters
        </h2>
        <Link href="/products" className="text-xs font-medium text-amber-700 hover:underline">
          Reset all
        </Link>
      </div>

      {/* Categories */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Categories
        </h3>
        <ul className="max-h-60 space-y-1 overflow-y-auto pr-1 text-sm">
          <li>
            <Link
              href={buildUrl({ category: null, subCategory: null })}
              className={`block rounded-lg px-2.5 py-1.5 ${
                !activeCategory
                  ? "bg-amber-50 font-semibold text-amber-800"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              All Categories
            </Link>
          </li>
          {categories.map((cat) => {
            const isSelected = cat.name.toLowerCase() === activeCategory.toLowerCase();
            return (
              <li key={cat.name}>
                <Link
                  href={buildUrl({ category: cat.name, subCategory: null })}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 ${
                    isSelected
                      ? "bg-amber-50 font-semibold text-amber-800"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  <span className="text-xs text-slate-400">{cat.count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Subcategories when category selected */}
      {selectedCatObj && selectedCatObj.subCategories.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Subcategories
          </h3>
          <ul className="space-y-1 text-sm">
            {selectedCatObj.subCategories.map((sub) => {
              const isSelected = sub.name.toLowerCase() === activeSubCategory.toLowerCase();
              return (
                <li key={sub.name}>
                  <Link
                    href={buildUrl({ subCategory: isSelected ? null : sub.name })}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 ${
                      isSelected
                        ? "bg-amber-50 font-semibold text-amber-800"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <span className="truncate capitalize">{sub.name}</span>
                    <span className="text-xs text-slate-400">{sub.count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Price range */}
      <form onSubmit={applyPriceFilter} className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Price Range (₹)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            aria-label="Minimum price"
            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-amber-500"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            aria-label="Maximum price"
            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-amber-500"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-slate-900 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
        >
          Apply Price
        </button>
      </form>

      {/* Brands */}
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Brands
        </h3>
        <ul className="max-h-48 space-y-1 overflow-y-auto pr-1 text-sm">
          {brands.map((brand) => {
            const isSelected = brand.toLowerCase() === activeBrand.toLowerCase();
            return (
              <li key={brand}>
                <Link
                  href={buildUrl({ brand: isSelected ? null : brand })}
                  className={`block truncate rounded-lg px-2.5 py-1 ${
                    isSelected
                      ? "bg-amber-50 font-semibold text-amber-800"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {brand}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
