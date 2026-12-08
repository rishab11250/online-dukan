import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import AdminProductForm from "@/components/admin/AdminProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin("/admin/products/new");

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-semibold text-amber-700 hover:underline"
        >
          ← Back to Products
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Add New Product</h1>
      </div>
      <AdminProductForm mode="create" />
    </div>
  );
}
