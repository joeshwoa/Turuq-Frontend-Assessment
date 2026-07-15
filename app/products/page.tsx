import type { Metadata } from "next";
import { getProducts } from "@/lib/api";
import { ProductGrid } from "@/components/products/product-grid";

export const metadata: Metadata = {
  title: "Products · Turuq Warehouse Console",
};

/**
 * `/products` — a Server Component, so `getProducts()` runs on the server
 * and only the resulting JSON (not any fetch/API logic) ever reaches the
 * browser. Flutter analogy: like an `async` `build()`-time data load with
 * no `FutureBuilder`/loading-state juggling on the client — Next.js instead
 * shows `loading.tsx` automatically via Suspense while this awaits.
 */
export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <div className="px-6 py-10 md:px-10">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Products</h1>
        <p className="mt-2 text-muted-foreground">
          All items currently tracked in the warehouse. Select any product to
          view and update its details.
        </p>
      </div>

      <div className="mt-6">
        <ProductGrid products={products} />
      </div>
    </div>
  );
}
