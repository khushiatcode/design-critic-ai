export function LoadingSkeleton() {
  return (
    <div>
      <p className="px-8 py-6 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
        Analyzing specimen <span className="loading-cursor">|</span>
      </p>
      {["01", "02", "03", "04"].map((number) => (
        <div key={number} className="border-b border-border px-8 py-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              {number}
            </div>
            <div className="h-8 w-16 loading-shimmer" />
          </div>
          <div className="space-y-3">
            <div className="h-3 w-full loading-shimmer" />
            <div className="h-3 w-10/12 loading-shimmer" />
            <div className="h-3 w-7/12 loading-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}
