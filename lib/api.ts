import "server-only";
import type { Product } from "@/lib/types";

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

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_BASE_URL}/products`, {
    // Revalidate at most once a minute — fresh enough for a demo dataset
    // without re-fetching 100 records on every request.
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Failed to load products (status ${res.status})`);
  }

  const raw: RawProduct[] = await res.json();
  return raw.map(normalizeProduct);
}

/**
 * The shared mockapi.io backend's `GET /products/:id` route is broken — it
 * 404s for every id we've tested, even ones that clearly exist in the list
 * endpoint (verified directly with curl). Rather than depend on a route we
 * can't fix, we fetch the (already-cached, revalidated-per-minute) full
 * list and find the match in memory. With only 100 records this is cheap,
 * and it happens to also be more resilient than a single flaky endpoint.
 */
export async function getProduct(id: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((product) => product.id === id) ?? null;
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
