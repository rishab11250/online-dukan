import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth-helpers";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { formatCurrency, formatDate } from "@/lib/format";
import { ORDER_STATUS_META } from "@/lib/order-status";

export const dynamic = "force-dynamic";

async function DashboardContent() {
  const stats = await getAdminDashboardStats();

  const orderCards = [
    { label: "Total Orders", value: stats.orders.total, accent: "text-slate-900" },
    { label: "Pending", value: stats.orders.pending, accent: "text-amber-600" },
    { label: "In Progress", value: stats.orders.inProgress, accent: "text-blue-600" },
    { label: "Delivered", value: stats.orders.delivered, accent: "text-emerald-600" },
    { label: "Cancelled / Rejected", value: stats.orders.cancelledOrRejected, accent: "text-rose-600" },
    { label: "Return Requests", value: stats.orders.returnRequested, accent: "text-orange-600" },
  ];

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday },
    { label: "This Week", value: stats.revenue.thisWeek },
    { label: "Last Week", value: stats.revenue.lastWeek },
  ];

  return (
    <div className="space-y-8">
      {/* Revenue Cards */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Revenue Ledger (Delivered Sales − Refunds)
          </h2>
          <span className="text-sm font-semibold text-slate-700">
            All-Time Net: {formatCurrency(stats.revenue.total)}
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {formatCurrency(card.value)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Order Stats */}
      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
          Order Statistics
        </h2>
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {orderCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className={`mt-2 text-2xl font-extrabold ${card.accent}`}>{card.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Store Totals */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Active Products</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.totals.products}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Customers</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.totals.customers}</p>
        </div>
      </section>

      {/* Recent Orders & Low Stock */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-amber-700 hover:underline">
              Manage all →
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2">Order #</th>
                    <th className="py-2">Customer</th>
                    <th className="py-2">Total</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 font-mono font-semibold">
                        <Link href={`/admin/orders/${o.id}`} className="text-amber-700 hover:underline">
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2.5">
                        <p className="font-medium text-slate-900">{o.customerName}</p>
                        <p className="text-slate-400">{formatDate(o.createdAt)}</p>
                      </td>
                      <td className="py-2.5 font-semibold">{formatCurrency(o.total)}</td>
                      <td className="py-2.5">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                            ORDER_STATUS_META[o.status].badgeClass
                          }`}
                        >
                          {ORDER_STATUS_META[o.status].label}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Low Stock Products (≤ 5)</h2>
            <Link href="/admin/products" className="text-xs font-semibold text-amber-700 hover:underline">
              Inventory →
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-slate-500">All products are well stocked.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {stats.lowStockProducts.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <Link
                      href={`/admin/products/${p.id}/edit`}
                      className="font-medium text-slate-900 hover:text-amber-700"
                    >
                      {p.name}
                    </Link>
                    <p className="text-xs text-slate-500">{p.category}</p>
                  </div>
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default async function AdminDashboardPage() {
  await requireAdmin("/admin");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-slate-600">
          Real-time order pipeline, revenue ledger, and inventory alerts.
        </p>
      </div>

      <Suspense
        fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" />}
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
