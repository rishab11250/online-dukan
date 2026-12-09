import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Star } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { getProductByIdOrSlug, listProducts } from "@/lib/services/product.service";
import BackButton from "@/components/store/BackButton";
import ProductImage from "@/components/ProductImage";
import ProductDetailActions from "@/components/store/ProductDetailActions";
import ReviewSection from "@/components/store/ReviewSection";
import RelatedProducts from "@/components/store/RelatedProducts";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const featured = await listProducts({ featuredOnly: true, limit: 12 });
    return featured.data.map((p) => ({ id: p.id }));
  } catch {
    return [];
  }
}

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductByIdOrSlug(id);

  if (!product) {
    notFound();
  }

  const inStock = product.isActive && product.stock > 0;

  return (
    <main>
      <div className="mb-4">
        <BackButton label="Back to products" />
      </div>

      <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 lg:grid-cols-2 lg:p-8">
        <div className="space-y-3">
          <div className="overflow-hidden rounded-2xl bg-slate-100">
            <ProductImage
              src={product.image}
              alt={product.name}
              className="h-96 w-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(0, 4).map((img, i) => (
                <ProductImage
                  key={i}
                  src={img}
                  alt={`${product.name} view ${i + 1}`}
                  className="h-20 w-full rounded-xl border border-slate-200 object-cover"
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700">
              <span>{product.category}</span>
              <span>•</span>
              <span className="text-slate-500">{product.subCategory}</span>
            </div>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-4 text-sm">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)}
              </span>
              <span className="text-slate-500">{product.numReviews} reviews</span>
              <span className="text-slate-400">|</span>
              <span className="font-medium text-slate-700">Brand: {product.brand}</span>
            </div>

            <p className="mt-5 text-3xl font-extrabold text-slate-900">
              {formatCurrency(product.price)}
            </p>
            <p
              className={`mt-1 text-sm font-semibold ${
                inStock ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {inStock ? `In Stock (${product.stock} available)` : "Out of Stock"}
            </p>

            <p className="mt-5 text-sm leading-relaxed text-slate-600">
              {product.description}
            </p>
          </div>

          <ProductDetailActions product={product} />
        </div>
      </div>

      <Suspense
        fallback={
          <div className="mt-12 h-48 animate-pulse rounded-2xl bg-slate-200" />
        }
      >
        <ReviewSection
          productId={product.id}
          averageRating={product.rating}
          numReviews={product.numReviews}
        />
      </Suspense>

      <Suspense
        fallback={
          <div className="mt-12 h-64 animate-pulse rounded-2xl bg-slate-200" />
        }
      >
        <RelatedProducts productId={product.id} category={product.category} />
      </Suspense>
    </main>
  );
}
