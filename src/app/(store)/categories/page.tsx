import Link from "next/link";
import { getCategoryTree } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  const categories = await getCategoryTree();

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">All Categories</h1>
      <p className="mt-1 text-sm text-slate-600">
        Explore products organized by category and subcategory.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.name}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <Link
                href={`/categories/${encodeURIComponent(cat.name)}`}
                className="text-lg font-bold text-slate-900 hover:text-amber-700"
              >
                {cat.name}
              </Link>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {cat.count}
              </span>
            </div>
            {cat.subCategories.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {cat.subCategories.slice(0, 8).map((sub) => (
                  <Link
                    key={sub.name}
                    href={`/categories/${encodeURIComponent(cat.name)}/${encodeURIComponent(sub.name)}`}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-700 hover:bg-amber-50 hover:text-amber-800"
                  >
                    {sub.name} ({sub.count})
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
