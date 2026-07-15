"use client";

import { motion } from "motion/react";
import type { Product } from "@/lib/types";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/**
 * The "top of the page" summary the brief asks for. `version` increments by
 * 1 every time the edit form below saves successfully; re-keying the
 * wrapper on `version` replays the initial→animate highlight, but only for
 * versions after the first (mount) render, so the page doesn't flash on
 * first load.
 */
export function ProductSummary({ product, version }: { product: Product; version: number }) {
  return (
    <motion.div
      key={version}
      initial={version > 0 ? { backgroundColor: "rgba(245, 158, 11, 0.35)" } : false}
      animate={{ backgroundColor: "rgba(245, 158, 11, 0)" }}
      transition={{ duration: 1.2, ease: "easeOut" }}
      className="grid grid-cols-2 gap-6 rounded-xl border border-border/60 bg-card p-6 sm:grid-cols-4"
    >
      <Field label="ID" value={`#${product.id}`} mono />
      <Field label="Name" value={product.productName} />
      <Field label="Variant" value={product.productVariant} />
      <Field label="Price" value={currency.format(product.productPrice)} mono />
    </motion.div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={`mt-1 truncate text-lg font-semibold ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}
