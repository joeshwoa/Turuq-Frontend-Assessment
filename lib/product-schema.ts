import { z } from "zod";
import type { UpdateProductState } from "@/actions/product-actions";

/**
 * Single source of truth for what a valid product edit looks like — shared
 * between the client form (react-hook-form's zodResolver, for instant
 * inline validation) and the server action (which re-validates
 * independently, since a client can always be bypassed). Flutter analogy:
 * like sharing one `Formz`/validator class between a form widget and the
 * backend DTO instead of writing the rules twice.
 */
export const productFormSchema = z.object({
  productName: z.string().trim().min(1, "Product name is required"),
  productVariant: z.string().trim().min(1, "Variant is required"),
  productPrice: z.coerce.number().positive("Price must be greater than 0"),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

/**
 * Lives here (not in actions/product-actions.ts) because a "use server"
 * file may only export async functions — every other export is treated as
 * a callable server reference, so a plain data constant like this has to
 * sit in an ordinary module instead.
 */
export const initialUpdateProductState: UpdateProductState = { status: "idle" };
