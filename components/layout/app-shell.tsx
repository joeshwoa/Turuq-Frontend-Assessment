import type { ReactNode } from "react";
import { SideNav } from "@/components/layout/side-nav";
import { MobileNav } from "@/components/layout/mobile-nav";

/**
 * Root layout shell: fixed sidebar (desktop) / top bar (mobile) plus the
 * routed page content. This stays a Server Component — only the pieces that
 * truly need interactivity (NavLink, ThemeToggle, MobileNav) are marked
 * 'use client' further down the tree.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <SideNav />
      <MobileNav />
      <main id="main-content" className="pt-14 md:pl-64 md:pt-0">
        {children}
      </main>
    </div>
  );
}
