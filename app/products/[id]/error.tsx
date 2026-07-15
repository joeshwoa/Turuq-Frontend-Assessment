"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProductDetailError({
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
        <h2 className="text-lg font-semibold">Couldn&rsquo;t load this product</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          The warehouse API didn&rsquo;t respond as expected. Try again in a
          moment.
        </p>
      </div>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
