import Link from "next/link";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Plain Server Component — every page number is a real `<Link href>`, so
 * paging works with zero client-side JavaScript and gets Next.js's
 * automatic hover-prefetching for free. Clicking a page link is a soft,
 * client-side route transition (App Router handles that natively for
 * `<Link>`), not a full reload.
 */
export function ProductPagination({
  page,
  totalPages,
  searchParams,
}: {
  page: number;
  totalPages: number;
  searchParams: URLSearchParams;
}) {
  if (totalPages <= 1) return null;

  function hrefForPage(target: number) {
    const params = new URLSearchParams(searchParams);
    if (target <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(target));
    }
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  const pageNumbers = getPageNumbers(page, totalPages);

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1 pt-4">
      <PageLink href={hrefForPage(1)} disabled={page <= 1} aria-label="First page">
        <ChevronsLeft className="size-4" aria-hidden="true" />
      </PageLink>

      <PageLink
        href={hrefForPage(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </PageLink>

      {pageNumbers.map((p, i) =>
        p === "ellipsis" ? (
          <span key={`ellipsis-${i}`} className="px-2 text-sm text-muted-foreground">
            &hellip;
          </span>
        ) : (
          <PageLink key={p} href={hrefForPage(p)} active={p === page} aria-label={`Page ${p}`}>
            {p}
          </PageLink>
        )
      )}

      <PageLink
        href={hrefForPage(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </PageLink>

      <PageLink href={hrefForPage(totalPages)} disabled={page >= totalPages} aria-label="Last page">
        <ChevronsRight className="size-4" aria-hidden="true" />
      </PageLink>
    </nav>
  );
}

function PageLink({
  href,
  active,
  disabled,
  children,
  ...props
}: {
  href: string;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
} & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (disabled) {
    return (
      <span
        aria-disabled="true"
        className="flex size-9 items-center justify-center rounded-lg text-sm text-muted-foreground/40"
      >
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex size-9 items-center justify-center rounded-lg text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-foreground hover:bg-accent hover:text-accent-foreground"
      )}
      {...props}
    >
      {children}
    </Link>
  );
}

/** Windowed page list: always show first/last, current ± 1, with `"ellipsis"` gaps between. */
function getPageNumbers(current: number, total: number): (number | "ellipsis")[] {
  const keep = new Set<number>([1, total]);
  for (let p = current - 1; p <= current + 1; p++) {
    if (p >= 1 && p <= total) keep.add(p);
  }

  const sorted = [...keep].sort((a, b) => a - b);
  const result: (number | "ellipsis")[] = [];
  let previous = 0;
  for (const p of sorted) {
    if (previous && p - previous > 1) result.push("ellipsis");
    result.push(p);
    previous = p;
  }
  return result;
}
