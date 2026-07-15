import { PackageSearch } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { Reveal } from "@/components/motion/reveal";
import type { Product } from "@/lib/types";

/**
 * Pure presentational grid — a Server Component. Search, variant filtering,
 * and sorting all now happen server-side (see `lib/api.ts` and
 * `ProductFilters`), so this component has nothing left to compute; it just
 * renders whatever page of results it was handed. Only the stagger-reveal
 * wrapper (`Reveal`) opts into client JS, and only for the first handful of
 * cards (`Math.min(index, 8)`) so a full page of results doesn't schedule
 * dozens of individually-delayed animations.
 */
export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <PackageSearch className="size-6" aria-hidden="true" />
        </span>
        <p className="text-sm text-muted-foreground">
          No products match these filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <Reveal key={product.id} delay={Math.min(index, 8) * 0.03}>
          <ProductCard product={product} />
        </Reveal>
      ))}
    </div>
  );
}
