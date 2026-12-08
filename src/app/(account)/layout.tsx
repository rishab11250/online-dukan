import Link from "next/link";
import { Heart, Package, ShoppingBag, User as UserIcon } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/account");

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-8">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4">
          <div className="border-b border-slate-100 pb-3">
            <p className="truncate text-sm font-bold text-slate-900">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <nav className="mt-3 space-y-1 text-sm" aria-label="Account navigation">
            <Link
              href="/orders"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-slate-100"
            >
              <Package className="h-4 w-4 text-slate-500" />
              My Orders
            </Link>
            <Link
              href="/wishlist"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-slate-100"
            >
              <Heart className="h-4 w-4 text-slate-500" />
              Wishlist
            </Link>
            <Link
              href="/account"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-slate-100"
            >
              <UserIcon className="h-4 w-4 text-slate-500" />
              Profile
            </Link>
            <Link
              href="/cart"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-slate-100"
            >
              <ShoppingBag className="h-4 w-4 text-slate-500" />
              Cart
            </Link>
          </nav>
        </aside>
        <main>{children}</main>
      </div>
      <Footer />
    </div>
  );
}
