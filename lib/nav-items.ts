export type NavItem = {
  href: string;
  label: string;
  icon: "home" | "package" | "layout-dashboard" | "settings";
  disabled?: boolean;
};

/**
 * Side navigation entries. Dashboard/Settings are placeholders per the
 * assessment brief ("include placeholders for future pages") — they render
 * as disabled links with a "Soon" badge instead of dead/broken routes.
 */
export const navItems: NavItem[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/products", label: "Products", icon: "package" },
  { href: "/dashboard", label: "Dashboard", icon: "layout-dashboard", disabled: true },
  { href: "/settings", label: "Settings", icon: "settings", disabled: true },
];
