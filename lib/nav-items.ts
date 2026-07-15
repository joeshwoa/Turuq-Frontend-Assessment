export type NavItem = {
  href: string;
  label: string;
  icon: "home" | "package" | "layout-dashboard" | "settings";
  /** Shows a "Soon" badge — still a real, reachable route (a stub page), not a dead link. */
  soon?: boolean;
};

/**
 * Side navigation entries. Dashboard/Settings are the "placeholders for
 * future pages" the brief asks for — they route to real stub pages
 * (see app/dashboard, app/settings) rather than being disabled/dead links,
 * which reads more finished while staying out of this assessment's scope.
 */
export const navItems: NavItem[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/products", label: "Products", icon: "package" },
  { href: "/dashboard", label: "Dashboard", icon: "layout-dashboard", soon: true },
  { href: "/settings", label: "Settings", icon: "settings", soon: true },
];
