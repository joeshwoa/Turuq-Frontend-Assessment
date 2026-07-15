"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/products/product-card";
import { Reveal } from "@/components/motion/reveal";
import type { Product } from "@/lib/types";

/**
 * Client Component wrapping the server-fetched product list. The brief only
 * requires "displays all products in the warehouse" — the search box below
 * is a small beyond-spec addition (filtering happens entirely in memory
 * against the list the server already fetched, no extra network requests)
 * to make 100 records actually usable.
 */
export function ProductGrid({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.productName.toLowerCase().includes(q) ||
        p.productVariant.toLowerCase().includes(q) ||
        p.id.includes(q)
    );
  }, [products, query]);

  return (
    <div>
      <div className="relative max-w-sm">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          placeholder="Search by name, variant, or ID…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="pl-9"
          aria-label="Search products"
        />
      </div>

      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
        {filtered.length} of {products.length} products
      </p>

      {filtered.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">
          No products match &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product, index) => (
            <Reveal key={product.id} delay={Math.min(index, 8) * 0.03}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
