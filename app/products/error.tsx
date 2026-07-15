"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * `error.tsx` must be a Client Component — Next.js wraps this route segment
 * in a React error boundary, and error boundaries rely on client-side
 * lifecycle methods. `reset()` re-renders the segment and retries the
 * failed server fetch, without a full page reload.
 */
export default function ProductsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <div>
        <h2 className="text-lg font-semibold">Couldn&rsquo;t load the products</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          The warehouse API didn&rsquo;t respond as expected. This can happen
          on the shared demo API — try again in a moment.
        </p>
      </div>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
