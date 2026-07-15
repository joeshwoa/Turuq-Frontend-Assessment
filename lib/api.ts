import "server-only";
import type { Product, ProductPage, ProductQuery } from "@/lib/types";
import { PRODUCT_SORTS } from "@/lib/types";

/**
 * Server-only data layer for the warehouse products API.
 *
 * Flutter analogy: think of this file as your `ProductRepository` /
 * `ApiClient` class that wraps Dio/http calls. The `import "server-only"`
 * line is a build-time guard — Next.js will throw a build error if any
 * Client Component ever tries to import this file, so API logic (and, if
 * we had one, an API key) can never leak into the browser bundle.
 */

const API_BASE_URL =
  process.env.PRODUCTS_API_BASE_URL ??
  "https://6776992512a55a9a7d0c4868.mockapi.io";

const DEFAULT_PAGE_SIZE = 24;

/**
 * This mockapi.io endpoint is a shared public resource used by every
 * candidate taking this assessment. We only ever read and PUT (update)
 * a single record here — never DELETE or bulk-write — and every write is
 * defensive (see `updateProduct` in actions/product-actions.ts) because the
 * data can be reset or modified by others at any time.
 */

/** Raw shape returned by mockapi.io — note `id` is a JSON number, not a string. */
type RawProduct = { id: number | string; productName: string; productVariant: string; productPrice: number };

/**
 * Normalizes the API's numeric `id` to a string at the fetch boundary, so
 * every other file in the app can trust `Product.id` is always a string
 * (used directly in URLs like `/products/${id}` and in string comparisons).
 * Flutter analogy: this is the `fromJson` factory on a model class — the
 * one place that reconciles "what the API actually sends" with "what our
 * app's types promise."
 */
function normalizeProduct(raw: RawProduct): Product {
  return { ...raw, id: String(raw.id) };
}

async function fetchRaw(params: URLSearchParams, revalidateSeconds: number): Promise<RawProduct[]> {
  const res = await fetch(`${API_BASE_URL}/products?${params.toString()}`, {
    next: { revalidate: revalidateSeconds },
  });

  if (!res.ok) {
    throw new Error(`Failed to load products (status ${res.status})`);
  }

  return res.json();
}

/**
 * Builds the query params shared by both the "give me this page" request
 * and the "count everything matching" request below — kept in one place so
 * the two can never drift out of sync (e.g. one filtering by variant and
 * the other forgetting to).
 */
function buildFilterParams(query: ProductQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.search) params.set("productName", query.search);
  if (query.variant) params.set("productVariant", query.variant);
  return params;
}

/**
 * Real server-side pagination: the actual page of data fetched here stays a
 * small, constant size (`limit` rows) no matter how large the underlying
 * collection grows — the "load everything, then slice/filter in memory"
 * approach this replaced does not scale, since it re-downloads and
 * re-renders the *entire* dataset on every visit regardless of how many
 * records actually exist.
 *
 * Sorting and the variant filter are also delegated to the API
 * (`sortBy`/`order`/`productVariant` query params — confirmed working via
 * curl) rather than done client-side, for the same reason.
 *
 * The one thing this mock API doesn't expose is a total-count header or a
 * lightweight count endpoint, so `totalCount` below is derived from a
 * *separate*, more heavily cached (5 minutes vs. 1 minute) request for the
 * same filters. That request's payload does scale with the filtered
 * result size — an inherent limitation of this specific demo backend, not
 * of the pagination approach itself. A real backend would return the total
 * alongside the page of data (e.g. an `X-Total-Count` header), and this
 * function's signature (`{ items, totalCount, ... }`) is written so
 * swapping in that source later wouldn't require any change to the
 * components that consume it.
 */
export async function getProducts(query: ProductQuery = {}): Promise<ProductPage> {
  const page = Math.max(1, query.page ?? 1);
  const limit = query.limit ?? DEFAULT_PAGE_SIZE;
  const sort = PRODUCT_SORTS.find((s) => s.value === query.sort) ?? PRODUCT_SORTS[0];

  const filterParams = buildFilterParams(query);

  const pageParams = new URLSearchParams(filterParams);
  if (sort.sortBy) {
    pageParams.set("sortBy", sort.sortBy);
    pageParams.set("order", sort.order);
  }
  pageParams.set("page", String(page));
  pageParams.set("limit", String(limit));

  const countParams = new URLSearchParams(filterParams);
  countParams.set("limit", "1000"); // covers this demo dataset's full size (100 records) — see note above

  const [pageRaw, allMatchingRaw] = await Promise.all([
    fetchRaw(pageParams, 60),
    fetchRaw(countParams, 300),
  ]);

  const totalCount = allMatchingRaw.length;

  return {
    items: pageRaw.map(normalizeProduct),
    page,
    limit,
    totalCount,
    totalPages: Math.max(1, Math.ceil(totalCount / limit)),
  };
}

/**
 * The shared mockapi.io backend's `GET /products/:id` route is broken — it
 * 404s for every id we've tested, even ones that clearly exist in the list
 * endpoint (verified directly with curl). Rather than depend on a route we
 * can't fix, we fetch the full list (cached) and find the match in memory.
 */
export async function getProduct(id: string): Promise<Product | null> {
  const raw = await fetchRaw(new URLSearchParams({ limit: "1000" }), 60);
  const match = raw.find((product) => String(product.id) === id);
  return match ? normalizeProduct(match) : null;
}

/** Returns the updated record on success, or `null` if the shared demo API rejected the write. */
export async function updateProductRemote(
  id: string,
  data: Omit<Product, "id">
): Promise<Product | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) return null;
    const raw: RawProduct = await res.json();
    return normalizeProduct(raw);
  } catch {
    // Network hiccup on the shared demo API — caller falls back gracefully.
    return null;
  }
}
