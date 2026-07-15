import { Boxes } from "lucide-react";
import { NavLink } from "@/components/layout/nav-link";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { navItems } from "@/lib/nav-items";

/**
 * Shared nav body rendered both inside the fixed desktop sidebar and inside
 * the mobile Sheet drawer, so the two never drift out of sync.
 */
export function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-4 py-5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Boxes className="size-5" aria-hidden="true" />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-semibold">Turuq</p>
          <p className="text-xs text-muted-foreground">Warehouse Console</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3" aria-label="Primary">
        {navItems.map((item) => (
          <NavLink key={item.href} item={item} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="flex items-center justify-between gap-2 border-t border-sidebar-border px-4 py-4">
        <p className="text-xs text-muted-foreground">Frontend Assessment</p>
        <ThemeToggle />
      </div>
    </div>
  );
}
