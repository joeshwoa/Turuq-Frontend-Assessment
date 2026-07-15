import Link from "next/link";
import { Package } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/types";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.id}`} className="group block h-full">
      <Card className="h-full border-border/60 transition-all duration-200 group-hover:-translate-y-1 group-hover:border-primary/40 group-hover:shadow-lg group-hover:shadow-primary/5">
        <CardContent className="flex h-full flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Package className="size-4" aria-hidden="true" />
            </span>
            <Badge variant="outline" className="font-mono text-[10px]">
              #{product.id}
            </Badge>
          </div>
          <div>
            <p className="font-semibold leading-snug">{product.productName}</p>
            <p className="text-sm text-muted-foreground">{product.productVariant}</p>
          </div>
          <p className="mt-auto font-mono text-lg font-semibold text-primary">
            {currency.format(product.productPrice)}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
