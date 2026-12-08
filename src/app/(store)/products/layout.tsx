import { Suspense } from "react";
import ProductFiltersSidebar from "@/components/store/ProductFiltersSidebar";
import { getBrands, getCategoryTree } from "@/lib/services/product.service";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, brands] = await Promise.all([getCategoryTree(), getBrands(30)]);

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <Suspense
          fallback={<div className="h-96 animate-pulse rounded-2xl bg-slate-200" />}
        >
          <ProductFiltersSidebar categories={categories} brands={brands} />
        </Suspense>
      </div>
      <div>{children}</div>
    </div>
  );
}
