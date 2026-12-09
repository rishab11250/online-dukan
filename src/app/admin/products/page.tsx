import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { getCategoryTree, listProducts } from "@/lib/services/product.service";
import { formatCurrency } from "@/lib/format";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import ProductImage from "@/components/ProductImage";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}) {
  await requireAdmin("/admin/products");
  const sp = await searchParams;
  const search = sp.search?.trim() || "";
  const category = sp.category?.trim() || "";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const [result, categories] = await Promise.all([
    listProducts({
      search: search || undefined,
      category: category || undefined,
      page,
      limit: 15,
      includeInactive: true,
    }),
    getCategoryTree(),
  ]);

  function makePageUrl(targetPage: number) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (targetPage > 1) params.set("page", String(targetPage));
    return `/admin/products?${params.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Products</h1>
          <p className="mt-1 text-sm text-slate-600">
            {result.pagination.total} total products
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      <form method="get" className="flex flex-wrap gap-3">
        <input
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Search product name or brand..."
          aria-label="Search products"
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-amber-500"
        />
        <select
          name="category"
          defaultValue={category}
          aria-label="Filter by category"
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-amber-500"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Filter
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.data.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <ProductImage
                        src={p.image}
                        alt={p.name}
                        className="h-10 w-10 rounded-lg bg-slate-100 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="max-w-xs truncate font-semibold text-slate-900">
                          {p.name}
                        </p>
                        <p className="text-xs text-slate-500">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{p.category}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {formatCurrency(p.price)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-semibold ${
                        p.stock <= 5 ? "text-rose-600" : "text-slate-800"
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    ★ {p.rating.toFixed(1)} ({p.numReviews})
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.isActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {p.isActive ? "Active" : "Archived"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/products/${p.id}/edit`}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Edit
                      </Link>
                      <DeleteProductButton productId={p.id} productName={p.name} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {result.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          {result.pagination.hasPreviousPage ? (
            <Link
              href={makePageUrl(result.pagination.page - 1)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold"
            >
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-xs text-slate-500">
            Page {result.pagination.page} of {result.pagination.totalPages}
          </span>
          {result.pagination.hasNextPage ? (
            <Link
              href={makePageUrl(result.pagination.page + 1)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold"
            >
              Next →
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}
    </div>
  );
}
