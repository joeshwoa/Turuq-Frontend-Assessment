import { cn } from "@/lib/utils"

/**
 * Loading placeholder with a moving shimmer sweep (a `::after` gradient
 * translated across the box via the `animate-shimmer` keyframe defined in
 * globals.css), the standard "professional" loading treatment vs. a flat
 * pulse. Falls back to a static pulse under `prefers-reduced-motion`
 * (handled in CSS, since this can render inside Server Components like
 * loading.tsx where the `useReducedMotion()` JS hook isn't available).
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "relative isolate overflow-hidden rounded-md bg-muted",
        "after:absolute after:inset-0 after:-translate-x-full after:animate-shimmer after:bg-gradient-to-r after:from-transparent after:via-foreground/10 after:to-transparent",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
