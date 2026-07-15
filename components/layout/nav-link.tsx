"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Package,
  LayoutDashboard,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/lib/nav-items";

const ICONS: Record<NavItem["icon"], LucideIcon> = {
  home: Home,
  package: Package,
  "layout-dashboard": LayoutDashboard,
  settings: Settings,
};

/**
 * One entry in the side navigation. Active-state detection is why this must
 * be a Client Component: `usePathname()` reads the live browser URL, which
 * a Server Component has no way to subscribe to (it only ever sees the URL
 * that was true when the request was rendered).
 *
 * The active item's highlight is a `motion.span` sharing `layoutId="nav-pill"`
 * across every NavLink instance. Framer Motion detects that the element with
 * that id moved to a new spot in the tree and animates the FLIP transition
 * automatically — no manual position math needed.
 */
export function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
  const Icon = ICONS[item.icon];

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "relative flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        isActive
          ? "text-sidebar-primary-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      )}
    >
      {isActive && (
        <motion.span
          layoutId="nav-pill"
          className="absolute inset-0 rounded-lg bg-sidebar-primary"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
      <span className="relative flex items-center gap-3">
        <Icon className="size-4" aria-hidden="true" />
        {item.label}
      </span>
      {item.soon && (
        <Badge
          variant="outline"
          className={cn(
            "relative text-[10px] font-normal",
            isActive ? "border-sidebar-primary-foreground/30 text-sidebar-primary-foreground/80" : "text-sidebar-foreground/50"
          )}
        >
          Soon
        </Badge>
      )}
    </Link>
  );
}
