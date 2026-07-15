"use client";

import { useState } from "react";
import { ProductSummary } from "@/components/products/product-summary";
import { ProductEditForm } from "@/components/products/product-edit-form";
import type { Product } from "@/lib/types";

/**
 * Owns the client-side state for one product detail page: the summary at
 * the top and the edit form at the bottom both read/write through here, so
 * a successful save is reflected immediately without waiting on a full
 * server round trip + re-render.
 */
export function ProductDetailClient({ product: initialProduct }: { product: Product }) {
  const [product, setProduct] = useState(initialProduct);
  const [version, setVersion] = useState(0);

  function handleSaved(updated: Product) {
    setProduct(updated);
    setVersion((v) => v + 1);
  }

  return (
    <div className="space-y-8">
      <ProductSummary product={product} version={version} />

      <div>
        <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Edit details
        </h2>
        <div className="mt-4">
          <ProductEditForm product={product} onSaved={handleSaved} />
        </div>
      </div>
    </div>
  );
}
