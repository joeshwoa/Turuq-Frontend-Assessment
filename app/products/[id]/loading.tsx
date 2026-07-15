import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetailLoading() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10 md:px-10">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-4 h-8 w-64" />
      <Skeleton className="mt-2 h-4 w-80" />
      <Skeleton className="mt-6 h-32 w-full rounded-xl" />
      <Skeleton className="mt-8 h-64 w-full rounded-xl" />
    </div>
  );
}
