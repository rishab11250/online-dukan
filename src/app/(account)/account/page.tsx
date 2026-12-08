import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await requireUser("/account");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-600">Account details and shortcuts.</p>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 text-sm">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <dt className="text-slate-500">Full Name</dt>
          <dd className="mt-1 font-semibold text-slate-900">{user.name}</dd>
        </div>
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <dt className="text-slate-500">Email</dt>
          <dd className="mt-1 font-semibold text-slate-900">{user.email}</dd>
        </div>
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <dt className="text-slate-500">Role</dt>
          <dd className="mt-1 font-semibold text-slate-900">{user.role}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/orders"
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View My Orders
        </Link>
        {user.role === "ADMIN" && (
          <Link
            href="/admin"
            className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100"
          >
            Open Admin Panel
          </Link>
        )}
      </div>
    </div>
  );
}
