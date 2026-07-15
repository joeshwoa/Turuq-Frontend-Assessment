import Link from "next/link";
import { PackageX } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Rendered when `getProduct(id)` returns null (404 from the API, or an invalid id). */
export default function ProductNotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <PackageX className="size-6" aria-hidden="true" />
      </span>
      <div>
        <h2 className="text-lg font-semibold">Product not found</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          This product doesn&rsquo;t exist — it may have been removed from the
          shared demo dataset.
        </p>
      </div>
      <Button asChild>
        <Link href="/products">Back to products</Link>
      </Button>
    </div>
  );
}
