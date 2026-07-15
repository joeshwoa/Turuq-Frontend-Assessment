"use server";

import { revalidatePath } from "next/cache";
import { updateProductRemote } from "@/lib/api";
import { productFormSchema } from "@/lib/product-schema";
import type { Product } from "@/lib/types";

export type UpdateProductState = {
  status: "idle" | "success" | "error";
  message?: string;
  product?: Product;
  /** false when the shared demo API rejected/failed the write but we still reflect the edit locally. */
  persisted?: boolean;
};

/**
 * Server Action ("use server") that backs the product edit form.
 *
 * Bound with the product `id` on the client (`updateProduct.bind(null, id)`)
 * so it matches the `(prevState, formData) => nextState` shape
 * `useActionState` expects. Flutter analogy: this is like a repository
 * method your form calls on submit — except it runs on the server, is
 * invoked over the network automatically by Next.js, and the client never
 * sees its implementation (no API route to hand-write).
 *
 * Never trust client-side validation alone: the same zod schema used by the
 * form runs again here, since a request can always bypass the browser.
 */
export async function updateProduct(
  id: string,
  _prevState: UpdateProductState,
  formData: FormData
): Promise<UpdateProductState> {
  const parsed = productFormSchema.safeParse({
    productName: formData.get("productName"),
    productVariant: formData.get("productVariant"),
    productPrice: formData.get("productPrice"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Please check the form fields.",
    };
  }

  // This mockapi.io resource is shared across every candidate taking this
  // assessment, so the write is best-effort: if it fails (reset dataset,
  // rate limiting, network hiccup) we still reflect the edit in the UI
  // rather than blocking the user, but say so honestly via `persisted`.
  const remote = await updateProductRemote(id, parsed.data);

  revalidatePath(`/products/${id}`);
  revalidatePath("/products");

  return {
    status: "success",
    persisted: remote !== null,
    product: remote ?? { id, ...parsed.data },
    message: remote
      ? "Product updated."
      : "Shown here, but the shared demo API didn't confirm the save.",
  };
}
