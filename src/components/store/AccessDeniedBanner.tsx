"use client";

import { useSearchParams } from "next/navigation";

export default function AccessDeniedBanner() {
  const searchParams = useSearchParams();
  if (searchParams.get("error") !== "access_denied") return null;

  return (
    <div
      role="alert"
      className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
    >
      Access denied: You do not have administrator permissions for that page.
    </div>
  );
}
