import ProductCard from "@/components/ProductCard";
import { getRelatedProducts } from "@/lib/services/product.service";

export default async function RelatedProducts({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const related = await getRelatedProducts(productId, category, 4);
  if (related.length === 0) return null;

  return (
    <section className="mt-12 border-t border-slate-200 pt-10">
      <h2 className="mb-5 text-2xl font-bold text-slate-900">Related Products</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((p) => (
          <ProductCard key={p.id} data={p} />
        ))}
      </div>
    </section>
  );
}
