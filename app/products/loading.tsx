import { Skeleton } from "@/components/ui/skeleton";

/**
 * Automatically shown by Next.js (via a React Suspense boundary it wraps
 * around this route segment) only on a "hard" entry into `/products` — the
 * first visit, a full reload, or before client JS has hydrated. Once
 * hydrated, `ProductFilters`' `startTransition` keeps the previous grid
 * visible during filter/sort/page changes instead of falling back to this
 * (see the comment in `product-filters.tsx`), so this shimmer is mostly
 * what a fresh visitor sees for the split-second before real data arrives.
 */
export default function ProductsLoading() {
  return (
    <div className="px-6 py-10 md:px-10">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="mt-3 h-4 w-80" />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Skeleton className="h-10 w-full max-w-sm" />
        <Skeleton className="h-10 w-full sm:w-40" />
        <Skeleton className="h-10 w-full sm:w-48" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
