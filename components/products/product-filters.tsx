"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useDebouncedCallback } from "@/lib/use-debounced-callback";
import { PRODUCT_SORTS, PRODUCT_VARIANTS } from "@/lib/types";

/**
 * Drives `/products`'s filters entirely through the URL's search params —
 * `q` (name search), `variant`, `sort` — rather than component state that
 * would need its own fetch machinery. Every change here calls
 * `router.replace` (no new history entry per keystroke) wrapped in
 * `startTransition`, which is what lets Next.js keep the *current* product
 * grid on screen — not swap to the loading skeleton — while the server
 * re-fetches with the new params. `isPending` below just adds a small
 * "still working on it" affordance on top of that.
 *
 * The search box specifically debounces at 400ms: typing "wireless mouse"
 * fires one request after you stop, not one per keystroke against a
 * shared demo API (or a real one, at scale — the same request-storm
 * problem shows up either way).
 */
export function ProductFilters({ totalCount }: { totalCount: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [searchValue, setSearchValue] = useState(searchParams.get("q") ?? "");

  // Fall back to the default option for anything that isn't a recognized
  // value — e.g. a hand-edited or stale URL — so the <Select> always shows
  // real text instead of rendering blank because its value matches no item.
  const rawVariant = searchParams.get("variant");
  const variant = (PRODUCT_VARIANTS as readonly string[]).includes(rawVariant ?? "") ? rawVariant! : "all";
  const rawSort = searchParams.get("sort");
  const sort = PRODUCT_SORTS.some((s) => s.value === rawSort) ? rawSort! : "default";

  const hasActiveFilters = searchParams.has("q") || searchParams.has("variant") || searchParams.has("sort");

  function commitParams(patch: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value && value !== "all" && value !== "default") {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }
    // Any filter change invalidates the current page number's meaning.
    params.delete("page");
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    });
  }

  const debouncedCommitSearch = useDebouncedCallback((value: string) => {
    commitParams({ q: value.trim() || undefined });
  }, 400);

  function handleSearchChange(value: string) {
    setSearchValue(value);
    debouncedCommitSearch(value);
  }

  function clearFilters() {
    setSearchValue("");
    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative max-w-sm flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          placeholder="Search by product name…"
          value={searchValue}
          onChange={(event) => handleSearchChange(event.target.value)}
          className="pl-9 pr-9"
          aria-label="Search products by name"
        />
        {isPending && (
          <Loader2
            className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
            aria-hidden="true"
          />
        )}
      </div>

      <Select value={variant} onValueChange={(value) => commitParams({ variant: value })}>
        <SelectTrigger className="w-full sm:w-40" aria-label="Filter by variant">
          <SelectValue placeholder="Variant" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All variants</SelectItem>
          {PRODUCT_VARIANTS.map((v) => (
            <SelectItem key={v} value={v}>
              {v}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={sort} onValueChange={(value) => commitParams({ sort: value })}>
        <SelectTrigger className="w-full sm:w-48" aria-label="Sort products">
          <SelectValue placeholder="Sort" />
        </SelectTrigger>
        <SelectContent>
          {PRODUCT_SORTS.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1.5 text-muted-foreground">
          <X className="size-3.5" aria-hidden="true" />
          Clear
        </Button>
      )}

      <p className="text-sm text-muted-foreground sm:ml-auto" aria-live="polite">
        {totalCount} {totalCount === 1 ? "product" : "products"}
      </p>
    </div>
  );
}
