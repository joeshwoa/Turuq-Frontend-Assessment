import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getProduct } from "@/lib/api";
import { ProductDetailClient } from "@/components/products/product-detail-client";

/**
 * `/products/[id]`. As of Next.js 16, `params` is always a Promise (this
 * was a Next 15 breaking change; Next 16 removed the old synchronous
 * fallback entirely) — it must be awaited before use, even though there's
 * no actual async work happening to resolve it. Flutter analogy: treat it
 * like a route argument that only becomes available after a microtask,
 * similar to awaiting `GoRouterState` inside an async `builder`.
 */
export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 md:px-10">
      <Link
        href="/products"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to products
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
        {product.productName}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Kept intentionally minimal, per the assessment brief — view the current
        details, then update them below.
      </p>

      <div className="mt-6">
        <ProductDetailClient product={product} />
      </div>
    </div>
  );
}
