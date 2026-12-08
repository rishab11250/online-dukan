import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { listProducts } from "@/lib/services/product.service";

export const revalidate = 60;

type ProductsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(val: string | string[] | undefined) {
  return Array.isArray(val) ? val[0] : val;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const query = await searchParams;
  const search = first(query.search)?.trim() || "";
  const category = first(query.category)?.trim() || "";
  const subCategory = first(query.subCategory)?.trim() || "";
  const brand = first(query.brand)?.trim() || "";
  const sort = first(query.sort)?.trim() || "newest";
  const minPrice = first(query.minPrice) ? Number(first(query.minPrice)) : undefined;
  const maxPrice = first(query.maxPrice) ? Number(first(query.maxPrice)) : undefined;
  const page = Math.max(1, Number.parseInt(first(query.page) ?? "1", 10) || 1);

  const result = await listProducts({
    search: search || undefined,
    category: category || undefined,
    subCategory: subCategory || undefined,
    brand: brand || undefined,
    sort,
    minPrice,
    maxPrice,
    page,
    limit: 12,
  });

  const { pagination } = result;

  function makePageUrl(targetPage: number) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (subCategory) params.set("subCategory", subCategory);
    if (brand) params.set("brand", brand);
    if (sort) params.set("sort", sort);
    if (minPrice !== undefined && !Number.isNaN(minPrice)) params.set("minPrice", String(minPrice));
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) params.set("maxPrice", String(maxPrice));
    params.set("page", String(targetPage));
    return `/products?${params.toString()}`;
  }

  return (
    <main>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-600">
            Catalog
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            {category ? `${category}${subCategory ? ` / ${subCategory}` : ""}` : "All Products"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing {result.data.length} of {pagination.total} products
          </p>
        </div>

        <form method="get" className="flex flex-wrap items-center gap-2">
          {category && <input type="hidden" name="category" value={category} />}
          {subCategory && <input type="hidden" name="subCategory" value={subCategory} />}
          {brand && <input type="hidden" name="brand" value={brand} />}
          {minPrice !== undefined && <input type="hidden" name="minPrice" value={minPrice} />}
          {maxPrice !== undefined && <input type="hidden" name="maxPrice" value={maxPrice} />}
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Search..."
            aria-label="Search products"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-amber-500"
          />
          <select
            name="sort"
            defaultValue={sort}
            aria-label="Sort products"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-amber-500"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Apply
          </button>
        </form>
      </div>

      {result.data.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-medium text-slate-700">No products match your filters.</p>
          <Link
            href="/products"
            className="mt-3 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Clear filters
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {result.data.map((product) => (
            <ProductCard key={product.id} data={product} />
          ))}
        </div>
      )}

      <nav
        className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5"
        aria-label="Pagination"
      >
        {pagination.hasPreviousPage ? (
          <Link
            href={makePageUrl(pagination.page - 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            ← Previous
          </Link>
        ) : (
          <span />
        )}
        <span className="text-sm text-slate-500">
          Page {pagination.page} of {Math.max(1, pagination.totalPages)}
        </span>
        {pagination.hasNextPage ? (
          <Link
            href={makePageUrl(pagination.page + 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Next →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}
