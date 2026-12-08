import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/format";
import ClearCartOnMount from "@/components/orders/ClearCartOnMount";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}/success`);
  const order = await getOrderByIdForActor(id, user.id, user.role);

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <ClearCartOnMount />
      <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
      <h1 className="mt-4 text-3xl font-bold text-slate-900">Order Placed!</h1>
      <p className="mt-2 text-sm text-slate-600">
        Order <span className="font-mono font-bold text-slate-900">{order.orderNumber}</span> is{" "}
        <span className="font-semibold text-amber-700">Pending</span> confirmation.
      </p>

      <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-5 text-left text-sm space-y-3">
        <div className="flex justify-between font-bold text-slate-900">
          <span>Total (Cash on Delivery)</span>
          <span>{formatCurrency(order.total)}</span>
        </div>
        <div className="border-t border-slate-200 pt-2 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">Delivering to:</p>
          <p>
            {order.shippingAddress.fullName}, {order.shippingAddress.addressLine},{" "}
            {order.shippingAddress.city}, {order.shippingAddress.state} —{" "}
            {order.shippingAddress.pincode}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={`/orders/${id}`}
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
