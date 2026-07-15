"use client";

/**
 * Thin wrapper around next-themes so the rest of the app never imports the
 * library directly. next-themes handles the "bonus" requirement from the
 * brief: it toggles a `dark` class on <html>, persists the choice to
 * localStorage, and — critically — injects a tiny blocking script into the
 * document `<head>` so the correct theme applies before React ever
 * hydrates. Without that, you'd see a flash of the wrong theme on reload.
 *
 * Flutter analogy: comparable to wrapping your app in a `ValueListenableBuilder`
 * fed by a `ThemeMode` stored in `SharedPreferences` — except the
 * "read preference before first frame" problem, which you'd normally solve
 * with a splash/loading gate, is solved here at the HTML level instead.
 */
import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
