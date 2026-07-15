import type { Metadata } from "next";
import { getProducts } from "@/lib/api";
import { ProductGrid } from "@/components/products/product-grid";
import { ProductFilters } from "@/components/products/product-filters";
import { ProductPagination } from "@/components/products/product-pagination";
import { PRODUCT_SORTS, PRODUCT_VARIANTS, type ProductSortValue, type ProductVariantFilter } from "@/lib/types";

export const metadata: Metadata = {
  title: "Products · Turuq Warehouse Console",
};

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Narrows whatever landed in the URL to only the values `getProducts` understands — bad/stale query strings just fall back to defaults instead of erroring. */
function parseSearchParams(sp: SearchParams) {
  const search = firstValue(sp.q)?.trim() || undefined;

  const rawVariant = firstValue(sp.variant);
  const variant = (PRODUCT_VARIANTS as readonly string[]).includes(rawVariant ?? "")
    ? (rawVariant as ProductVariantFilter)
    : undefined;

  const rawSort = firstValue(sp.sort);
  const sort = PRODUCT_SORTS.some((s) => s.value === rawSort) ? (rawSort as ProductSortValue) : undefined;

  const rawPage = Number(firstValue(sp.page));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  return { search, variant, sort, page };
}

/**
 * `/products` — a Server Component driven entirely by the URL's search
 * params (`q`, `variant`, `sort`, `page`). That's what makes the filtered/
 * paginated view bookmarkable and shareable, and it's what lets
 * `ProductFilters` update the results just by calling `router.replace` with
 * new params — no separate client-side fetch layer to keep in sync.
 */
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const query = parseSearchParams(sp);
  const { items, page, totalPages, totalCount } = await getProducts(query);

  const currentParams = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    const v = firstValue(value);
    if (v) currentParams.set(key, v);
  }

  return (
    <div className="px-6 py-10 md:px-10">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Products</h1>
        <p className="mt-2 text-muted-foreground">
          All items currently tracked in the warehouse. Select any product to
          view and update its details.
        </p>
      </div>

      <div className="mt-6 space-y-6">
        <ProductFilters totalCount={totalCount} />
        <ProductGrid products={items} />
        <ProductPagination page={page} totalPages={totalPages} searchParams={currentParams} />
      </div>
    </div>
  );
}
