import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Store,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";
import { logoutAction } from "@/actions/auth.actions";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin("/admin");

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Distinct Dark Admin Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-slate-950 p-5 text-slate-200 md:flex">
        <div>
          <div className="border-b border-slate-800 pb-4">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Admin Console
            </p>
            <p className="mt-1 text-lg font-bold text-white">Online Dukan</p>
          </div>

          <nav className="mt-6 space-y-1" aria-label="Admin navigation">
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  <Icon className="h-4 w-4 text-amber-400" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-slate-800 pt-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            <Store className="h-4 w-4" />
            Back to Storefront
          </Link>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div className="flex items-center gap-4">
            <span className="text-sm font-bold text-slate-900 md:hidden">
              Admin Console
            </span>
            <div className="flex gap-2 md:hidden">
              <Link href="/admin" className="text-xs font-medium text-slate-600">
                Dashboard
              </Link>
              <Link href="/admin/orders" className="text-xs font-medium text-slate-600">
                Orders
              </Link>
              <Link href="/admin/products" className="text-xs font-medium text-slate-600">
                Products
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-slate-600 sm:inline">
              Signed in as <strong className="text-slate-900">{admin.name}</strong>
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Logout
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
