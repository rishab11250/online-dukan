import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { listAdminOrders } from "@/lib/services/order.service";
import { formatCurrency, formatDate } from "@/lib/format";
import { ORDER_STATUS_META } from "@/lib/order-status";

export const dynamic = "force-dynamic";

const STATUS_TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
  { key: "ALL", label: "All" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  await requireAdmin("/admin/orders");
  const sp = await searchParams;
  const activeStatus = sp.status || "PENDING";
  const search = sp.search?.trim() || "";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const result = await listAdminOrders({
    status: activeStatus,
    search: search || undefined,
    page,
    limit: 15,
  });

  function makeUrl(updates: { status?: string; page?: number }) {
    const params = new URLSearchParams();
    params.set("status", updates.status ?? activeStatus);
    if (search) params.set("search", search);
    if (updates.page && updates.page > 1) params.set("page", String(updates.page));
    return `/admin/orders?${params.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Orders</h1>
          <p className="mt-1 text-sm text-slate-600">
            {result.pagination.total} matching orders
          </p>
        </div>

        <form method="get" className="flex gap-2">
          <input type="hidden" name="status" value={activeStatus} />
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Order # or customer email..."
            aria-label="Search orders"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <Link
            key={tab.key}
            href={makeUrl({ status: tab.key, page: 1 })}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              activeStatus === tab.key
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {result.data.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No orders found for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.data.map((order) => {
                  const userObj = order.user as unknown as {
                    name?: string;
                    email?: string;
                  } | null;
                  const meta = ORDER_STATUS_META[order.status];
                  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);

                  return (
                    <tr key={order._id.toString()} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{userObj?.name ?? "User"}</p>
                        <p className="text-xs text-slate-500">{userObj?.email ?? ""}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{itemCount}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/orders/${order._id.toString()}`}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {result.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          {result.pagination.hasPreviousPage ? (
            <Link
              href={makeUrl({ page: result.pagination.page - 1 })}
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
              href={makeUrl({ page: result.pagination.page + 1 })}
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
