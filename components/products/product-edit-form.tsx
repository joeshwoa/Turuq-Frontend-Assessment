"use client";

import { useActionState, useEffect, startTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VariantCombobox } from "@/components/products/variant-combobox";
import { updateProduct } from "@/actions/product-actions";
import {
  productFormSchema,
  initialUpdateProductState,
  type ProductFormValues,
} from "@/lib/product-schema";
import type { Product } from "@/lib/types";

/**
 * `productPrice` uses `z.coerce.number()`, so the schema's *input* shape
 * (what the form fields hold — a string from an <input>) differs from its
 * *output* shape (a number, after coercion). react-hook-form's 3-generic
 * `useForm<Input, Context, Output>` lets `handleSubmit` receive the
 * already-coerced `Output` type in `onSubmit`, while the form itself still
 * types `defaultValues`/`register` against the raw `Input` shape.
 */
type FormInput = z.input<typeof productFormSchema>;

/**
 * Edit form for a single product. Two validation layers work together:
 *
 * 1. `react-hook-form` + `zodResolver(productFormSchema)` — instant,
 *    client-side field errors as you type/blur, no round trip.
 * 2. `useActionState(updateProduct.bind(null, id), ...)` — the same schema
 *    re-checked on the server inside the Server Action, which is the one
 *    that actually talks to the API. This is the authoritative check; the
 *    client-side pass is purely a UX nicety.
 *
 * Flutter analogy: like pairing a `TextFormField`'s local `validator` with
 * a repository call that re-validates before hitting the network — except
 * the "network call" here is a plain async function import, not a hand-rolled
 * HTTP client + endpoint.
 */
export function ProductEditForm({
  product,
  onSaved,
}: {
  product: Product;
  onSaved: (product: Product) => void;
}) {
  const [state, formAction, isPending] = useActionState(
    updateProduct.bind(null, product.id),
    initialUpdateProductState
  );

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      productName: product.productName,
      productVariant: product.productVariant,
      productPrice: product.productPrice,
    },
  });

  useEffect(() => {
    if (state.status === "success" && state.product) {
      onSaved(state.product);
      reset({
        productName: state.product.productName,
        productVariant: state.product.productVariant,
        productPrice: state.product.productPrice,
      });
      if (state.persisted) {
        toast.success(state.message ?? "Product updated.");
      } else {
        toast.warning(state.message ?? "Saved locally only.");
      }
    } else if (state.status === "error") {
      toast.error(state.message ?? "Something went wrong.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  function onSubmit(values: ProductFormValues) {
    const formData = new FormData();
    formData.set("productName", values.productName);
    formData.set("productVariant", values.productVariant);
    formData.set("productPrice", String(values.productPrice));
    // react-hook-form's handleSubmit runs this from a plain DOM submit
    // event, not from a <form action={formAction}>. useActionState's
    // dispatcher expects to run inside a transition either way, so we wrap
    // it explicitly — otherwise `isPending` silently stops tracking it.
    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="productName">Product name</Label>
          <Input id="productName" {...register("productName")} aria-invalid={!!errors.productName} />
          {errors.productName && (
            <p className="text-sm text-destructive">{errors.productName.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="productVariant">Variant</Label>
          <Controller
            name="productVariant"
            control={control}
            render={({ field }) => (
              <VariantCombobox id="productVariant" value={field.value} onChange={field.onChange} />
            )}
          />
          {errors.productVariant && (
            <p className="text-sm text-destructive">{errors.productVariant.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="productPrice">Price (USD)</Label>
          <Input
            id="productPrice"
            type="number"
            step="0.01"
            min="0"
            {...register("productPrice")}
            aria-invalid={!!errors.productPrice}
          />
          {errors.productPrice && (
            <p className="text-sm text-destructive">{errors.productPrice.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="productId">ID</Label>
          <Input id="productId" value={product.id} disabled className="font-mono" />
        </div>
      </div>

      <Button type="submit" disabled={isPending} className="gap-2">
        {isPending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Save className="size-4" aria-hidden="true" />
        )}
        Save changes
      </Button>
    </form>
  );
}
