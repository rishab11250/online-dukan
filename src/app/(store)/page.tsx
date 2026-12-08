import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import AccessDeniedBanner from "@/components/store/AccessDeniedBanner";
import { getCategoryTree, listProducts } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function HomePage() {
  const [featured, latest, categories] = await Promise.all([
    listProducts({ featuredOnly: true, limit: 4 }),
    listProducts({ sort: "newest", limit: 8 }),
    getCategoryTree(),
  ]);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={null}>
        <AccessDeniedBanner />
      </Suspense>

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-14 text-white shadow-lg sm:px-12 sm:py-20">
        <div className="max-w-2xl space-y-5">
          <span className="inline-block rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
            Cash on Delivery Available
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Everything you need, delivered to your doorstep.
          </h1>
          <p className="text-base text-slate-300 sm:text-lg">
            Browse 6,800+ curated products across Electronics, Fashion, Home, Fitness, and more.
            Pay only when your order arrives.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
            >
              Shop All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Browse Categories
            </Link>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <Truck className="h-8 w-8 shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-semibold text-slate-900">Free Shipping</p>
            <p className="text-xs text-slate-500">On all orders above ₹999</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <ShieldCheck className="h-8 w-8 shrink-0 text-emerald-600" />
          <div>
            <p className="text-sm font-semibold text-slate-900">Cash on Delivery</p>
            <p className="text-xs text-slate-500">Pay securely at your doorstep</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <RefreshCw className="h-8 w-8 shrink-0 text-blue-600" />
          <div>
            <p className="text-sm font-semibold text-slate-900">7-Day Returns</p>
            <p className="text-xs text-slate-500">Easy returns after delivery</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mt-12">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Shop by Category</h2>
          <Link href="/categories" className="text-sm font-semibold text-amber-700 hover:underline">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {categories.slice(0, 12).map((cat) => (
            <Link
              key={cat.name}
              href={`/categories/${encodeURIComponent(cat.name)}`}
              className="rounded-2xl border border-slate-200 bg-white p-4 text-center transition hover:border-amber-400 hover:shadow-sm"
            >
              <p className="truncate text-sm font-semibold text-slate-900">{cat.name}</p>
              <p className="mt-1 text-xs text-slate-500">{cat.count} items</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      {featured.data.length > 0 && (
        <section className="mt-12">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Featured Products</h2>
            <Link href="/products?sort=rating" className="text-sm font-semibold text-amber-700 hover:underline">
              Top rated →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.data.map((product) => (
              <ProductCard key={product.id} data={product} />
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      <section className="mt-12">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">New Arrivals</h2>
          <Link href="/products?sort=newest" className="text-sm font-semibold text-amber-700 hover:underline">
            Browse all →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {latest.data.map((product) => (
            <ProductCard key={product.id} data={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
