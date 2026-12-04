export function ProductCardSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-[#EAE0D8] bg-white shadow-sm dark:border-[#362D33] dark:bg-[#231E22]"
      aria-hidden="true"
    >
      <div className="skeleton-shimmer aspect-[4/3] w-full" />
      <div className="space-y-3 p-5">
        <div className="skeleton-shimmer h-3 w-24 rounded-full" />
        <div className="skeleton-shimmer h-5 w-4/5 rounded-md" />
        <div className="space-y-1.5">
          <div className="skeleton-shimmer h-3.5 w-full rounded-md" />
          <div className="skeleton-shimmer h-3.5 w-5/6 rounded-md" />
        </div>
        <div className="border-t border-[#EAE0D8]/70 pt-4 dark:border-[#362D33]">
          <div className="skeleton-shimmer h-5 w-20 rounded-md" />
        </div>
      </div>
    </div>
  );
}
