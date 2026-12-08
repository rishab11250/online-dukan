export default function ProductsLoading() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
        >
          <div className="h-44 rounded-xl bg-slate-200" />
          <div className="mt-4 h-4 w-2/3 rounded bg-slate-200" />
          <div className="mt-2 h-3 w-full rounded bg-slate-100" />
          <div className="mt-6 h-8 w-1/2 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
