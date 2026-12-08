export default function ProductDetailLoading() {
  return (
    <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-8 lg:grid-cols-2">
      <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      <div className="space-y-4">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        <div className="h-9 w-3/4 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-40 animate-pulse rounded bg-slate-200" />
        <div className="h-24 w-full animate-pulse rounded bg-slate-100" />
      </div>
    </div>
  );
}
