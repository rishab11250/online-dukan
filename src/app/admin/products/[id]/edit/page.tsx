import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { getProductByIdOrSlug } from "@/lib/services/product.service";
import AdminProductForm from "@/components/admin/AdminProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdmin(`/admin/products/${id}/edit`);

  const product = await getProductByIdOrSlug(id, { includeInactive: true });
  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-semibold text-amber-700 hover:underline"
        >
          ← Back to Products
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Edit Product: {product.name}
        </h1>
      </div>
      <AdminProductForm mode="edit" product={product} />
    </div>
  );
}
