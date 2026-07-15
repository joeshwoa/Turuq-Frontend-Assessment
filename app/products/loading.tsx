import { Skeleton } from "@/components/ui/skeleton";

/**
 * Automatically shown by Next.js (via a React Suspense boundary it wraps
 * around this route segment) while `page.tsx`'s async `getProducts()` call
 * is in flight. No manual loading-state wiring required — this file's
 * existence is the only thing Next.js needs to know to use it.
 */
export default function ProductsLoading() {
  return (
    <div className="px-6 py-10 md:px-10">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="mt-3 h-4 w-80" />
      <Skeleton className="mt-8 h-10 w-full max-w-sm" />
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
