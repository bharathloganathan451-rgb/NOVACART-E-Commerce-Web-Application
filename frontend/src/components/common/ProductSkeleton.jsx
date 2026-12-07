export default function ProductSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card-surface overflow-hidden animate-pulse">
          <div className="aspect-[4/3] w-full bg-slate-200" />
          <div className="p-4 space-y-3">
            <div className="flex justify-between">
              <div className="h-3 w-20 rounded bg-slate-200" />
              <div className="h-3 w-10 rounded bg-slate-200" />
            </div>
            <div className="h-4 w-3/4 rounded bg-slate-200" />
            <div className="h-3 w-1/3 rounded bg-slate-200" />
            <div className="pt-2 flex items-center justify-between">
              <div className="h-5 w-16 rounded bg-slate-200" />
              <div className="h-8 w-20 rounded-xl bg-slate-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
