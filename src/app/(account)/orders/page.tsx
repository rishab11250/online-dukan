import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { listUserOrders } from "@/lib/services/order.service";
import { formatCurrency, formatDate } from "@/lib/format";
import { ORDER_STATUS_META } from "@/lib/order-status";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "returns", label: "Returns" },
];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireUser("/orders");
  const sp = await searchParams;
  const activeTab = sp.status || "all";

  const orders = await listUserOrders(user.id, activeTab);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
        <p className="mt-1 text-sm text-slate-600">Track, cancel, or request returns.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key === "all" ? "/orders" : `/orders?status=${tab.key}`}
            className={`rounded-xl px-4 py-1.5 text-sm font-medium transition ${
              activeTab === tab.key
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-medium text-slate-700">No orders found.</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
            return (
              <Link
                key={order._id.toString()}
                href={`/orders/${order._id.toString()}`}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-amber-400 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {order.orderNumber}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Placed on {formatDate(order.createdAt)} • {itemCount} item
                    {itemCount === 1 ? "" : "s"}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-lg font-bold text-slate-900">
                    {formatCurrency(order.total)}
                  </p>
                  <p className="text-xs font-medium text-amber-700">View details →</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
