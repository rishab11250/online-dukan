import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { listProducts } from "@/lib/services/product.service";

export const revalidate = 60;

type CategorySlugPageProps = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ page?: string }>;
};

export default async function CategorySlugPage({
  params,
  searchParams,
}: CategorySlugPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = decodeURIComponent(slug[0] ?? "");
  const subCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const result = await listProducts({
    category,
    subCategory,
    page,
    limit: 12,
  });

  const basePath = subCategory
    ? `/categories/${encodeURIComponent(category)}/${encodeURIComponent(subCategory)}`
    : `/categories/${encodeURIComponent(category)}`;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <nav className="text-xs font-medium text-slate-500">
            <Link href="/categories" className="hover:text-slate-900">
              Categories
            </Link>
            <span> / </span>
            <Link
              href={`/categories/${encodeURIComponent(category)}`}
              className="hover:text-slate-900"
            >
              {category}
            </Link>
            {subCategory && (
              <>
                <span> / </span>
                <span className="capitalize text-slate-900">{subCategory}</span>
              </>
            )}
          </nav>
          <h1 className="mt-2 text-3xl font-bold capitalize text-slate-900">
            {subCategory ? `${category} — ${subCategory}` : category}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {result.pagination.total} products found
          </p>
        </div>
        <Link
          href={`/products?category=${encodeURIComponent(category)}`}
          className="text-sm font-semibold text-amber-700 hover:underline"
        >
          Filter in catalog →
        </Link>
      </div>

      {result.data.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-600">
          No products found in this category.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {result.data.map((product) => (
            <ProductCard key={product.id} data={product} />
          ))}
        </div>
      )}

      {result.pagination.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
          {result.pagination.hasPreviousPage ? (
            <Link
              href={`${basePath}?page=${result.pagination.page - 1}`}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium"
            >
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-slate-500">
            Page {result.pagination.page} of {result.pagination.totalPages}
          </span>
          {result.pagination.hasNextPage ? (
            <Link
              href={`${basePath}?page=${result.pagination.page + 1}`}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium"
            >
              Next →
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}
    </main>
  );
}
