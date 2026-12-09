import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import { getAllowedTransitions, ORDER_STATUS_META } from "@/lib/order-status";
import { formatCurrency, formatDateTime } from "@/lib/format";
import OrderUserActions from "@/components/orders/OrderUserActions";
import ProductImage from "@/components/ProductImage";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}`);
  const order = await getOrderByIdForActor(id, user.id, user.role);

  if (!order) {
    notFound();
  }

  const meta = ORDER_STATUS_META[order.status];
  const allowed = getAllowedTransitions(order.status, "USER", order.deliveredAt);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/orders" className="text-xs font-semibold text-amber-700 hover:underline">
            ← Back to My Orders
          </Link>
          <h1 className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on {formatDateTime(order.createdAt)}
          </p>
        </div>
        <span
          className={`rounded-full border px-3.5 py-1 text-xs font-bold ${meta.badgeClass}`}
        >
          {meta.label}
        </span>
      </div>

      <OrderUserActions orderId={id} allowedTransitions={allowed} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Items</h2>
          <ul className="divide-y divide-slate-100 text-sm">
            {order.items.map((item, idx) => (
              <li key={idx} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 rounded-lg bg-slate-100 object-cover"
                  />
                  <div>
                    <Link
                      href={`/products/${item.product.toString()}`}
                      className="font-semibold text-slate-900 hover:text-amber-700"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {item.variant} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-1 border-t border-slate-200 pt-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>{order.shippingFee === 0 ? "FREE" : formatCurrency(order.shippingFee)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900">
              <span>Total (COD)</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm space-y-1.5">
            <h2 className="text-base font-bold text-slate-900">Shipping Address</h2>
            <p className="font-semibold text-slate-800">{order.shippingAddress.fullName}</p>
            <p className="text-slate-600">{order.shippingAddress.addressLine}</p>
            <p className="text-slate-600">
              {order.shippingAddress.city}, {order.shippingAddress.state} —{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="text-slate-600">Phone: {order.shippingAddress.phone}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">Status Timeline</h2>
            <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-4">
              {order.statusHistory.map((entry, idx) => (
                <li key={idx} className="relative text-sm">
                  <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-amber-500" />
                  <p className="font-semibold text-slate-900">
                    {ORDER_STATUS_META[entry.status]?.label ?? entry.status}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDateTime(entry.changedAt)} • {entry.role}
                  </p>
                  {entry.note && (
                    <p className="mt-1 text-xs text-slate-600">Note: {entry.note}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
