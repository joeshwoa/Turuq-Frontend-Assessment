import { NavContent } from "@/components/layout/nav-content";

/** Persistent desktop sidebar. Hidden below the `md` breakpoint in favor of MobileNav. */
export function SideNav() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:block">
      <NavContent />
    </aside>
  );
}
