# Architecture

How this app is put together, and why. Companion to the root
[`README.md`](../README.md) (setup, requirements checklist) and
[`NEXTJS_FOR_FLUTTER_DEVS.md`](NEXTJS_FOR_FLUTTER_DEVS.md) (concept-by-concept
translation for a Flutter developer new to Next.js).

## Rendering strategy: Server vs. Client Components

The default for every file in `app/` and `components/` is a **Server
Component** — it renders once on the server and ships plain HTML; no
JavaScript for it is sent to the browser. A file only becomes a **Client
Component** (adds `'use client'` at the top, ships JS, can use hooks/state/
event handlers) when it genuinely needs interactivity. That boundary is
deliberate and kept as low in the tree as possible:

| File | Server or Client | Why |
|---|---|---|
| `app/page.tsx`, `app/products/page.tsx`, `app/products/[id]/page.tsx` | Server | Fetch data with plain `await`, no client-side loading state needed |
| `components/layout/app-shell.tsx`, `side-nav.tsx`, `nav-content.tsx` | Server | Pure layout — no state |
| `components/layout/nav-link.tsx` | Client | Needs `usePathname()` to know which link is active |
| `components/layout/theme-toggle.tsx`, `mobile-nav.tsx` | Client | Local UI state (open/closed, mounted flag) |
| `components/home/hero-scene.tsx` | Client | WebGL/three.js needs the browser's canvas + `window` |
| `components/motion/reveal.tsx`, `tilt-card.tsx` | Client | Framer Motion reads pointer/scroll position |
| `components/products/product-detail-client.tsx`, `product-edit-form.tsx` | Client | Local state for the live-updating summary, form handling |
| `components/products/product-card.tsx`, `home/profile-card.tsx` | Server | Pure presentational, no interactivity of their own |

A Server Component can render a Client Component as a child (that's how
`app/page.tsx` — server — renders `<HeroSection>` — client — which in turn
dynamically imports the actual 3D canvas). It cannot go the other way:
a Client Component can't `import` and directly render a Server Component,
though it can accept one as `children`/props. This is why, e.g.,
`ProductDetailClient` receives `product` as a plain prop from the server
page rather than fetching it itself.

## Data fetching & caching

`lib/api.ts` is the only file that talks to
`https://6776992512a55a9a7d0c4868.mockapi.io`. It's marked with
`import "server-only"` — a build-time guard that makes Next.js *fail the
build* if any Client Component ever tries to import it, so fetch logic (and,
in a real app, API keys) can never leak into the browser bundle.

- `getProducts()` fetches the full list with `next: { revalidate: 60 }` —
  Next.js caches the response and only re-fetches at most once a minute.
  This is Next's ISR (Incremental Static Regeneration) applied to a single
  `fetch` call, not the whole page.
- `getProduct(id)` does **not** call `GET /products/:id` — that route is
  broken on this shared demo API (confirmed with `curl`; see the README's
  "Known limitation" section). It reuses `getProducts()` (already cached)
  and finds the match in memory instead.
- Both normalize the API's numeric `id` field to a string once, at the
  boundary (`normalizeProduct`), so the rest of the app can trust
  `Product.id: string` without re-checking.

Because `getProducts()` is `await`-ed directly inside a Server Component,
Next.js automatically wraps the route in a Suspense boundary using
`loading.tsx` as the fallback — there's no manual "isLoading" state to wire
up, unlike a typical client-fetched app.

## The product update flow (Server Actions)

```
ProductEditForm (client)
  → react-hook-form validates (zod schema, instant, no round trip)
  → on submit, builds a FormData and calls the bound Server Action
       updateProduct.bind(null, product.id)
  → React's useActionState dispatches it inside a transition
       (actions/product-actions.ts, runs on the server)
       → re-validates with the SAME zod schema (never trust the client)
       → PUT to the shared API (best-effort; see README limitation)
       → revalidatePath so a future page load reflects the change
       → returns { status, product, persisted, message }
  → ProductDetailClient lifts the returned product into its own state
       → ProductSummary re-renders immediately with a highlight flash
       → sonner shows a success or "saved locally only" toast
```

The same `productFormSchema` (in `lib/product-schema.ts`) validates on both
sides — client-side for instant feedback, server-side because a request can
always bypass the browser. This is also why `lib/product-schema.ts`, not
`actions/product-actions.ts`, holds the shared `initialUpdateProductState`
constant: a file with a top-level `"use server"` directive may only export
async functions — every other export is treated as a callable server
reference, so a plain object has to live in an ordinary module instead.

## Theming

Tailwind v4's CSS-first `@theme` block in `app/globals.css` defines every
color as a CSS variable (`--background`, `--primary`, `--sidebar`, a custom
`--brand-amber`, etc.), each with a light (`:root`) and dark (`.dark`)
value. `next-themes`:

1. Applies the `dark` class to `<html>` based on the persisted preference
   (or OS preference, on first visit).
2. Persists the choice to `localStorage`.
3. Injects a tiny blocking script into `<head>` so the correct class is set
   *before* React hydrates — without this, you'd see a flash of the wrong
   theme on every reload.

`ThemeToggle` only renders its real icon after `mounted` is `true` (set in
a `useEffect`), because the server has no way to know the client's
persisted preference — rendering a neutral placeholder first avoids a
hydration mismatch.

## 3D scene & animation

The 3D hero is intentionally the *only* place in the app that spends this
kind of budget — everywhere else (product list, product detail) stays
"minimal" per the brief, with just hover/fade micro-interactions.

- `components/home/hero-scene.tsx` is `next/dynamic`-imported with
  `ssr: false` from `hero-section.tsx`, so three.js is never part of the
  server-rendered HTML or the initial JS the browser must parse before
  paint — it loads only once the hero actually mounts client-side.
- No environment/HDRI maps are fetched from a CDN — lighting is a plain
  three-point setup (`ambientLight` + two `directionalLight`s), so the
  scene renders identically offline and in production with zero extra
  network requests.
- An `IntersectionObserver` in `hero-section.tsx` sets the Canvas's
  `frameloop` to `"never"` once the hero scrolls out of view, so the GPU
  isn't kept busy rendering a canvas nobody can see.
- `useReducedMotion()` (from `motion`) is checked in every animated
  component (`Reveal`, `TiltCard`, `Template`, `HeroSection`, `HeroScene`'s
  caller); when set, the static `HeroFallback` renders instead of mounting
  the Canvas at all, and Framer Motion wrappers skip straight to their
  final state.
- `dpr={[1, 1.5]}` caps device-pixel-ratio rendering cost on high-DPI
  screens.

## Accessibility

- A "Skip to content" link (visually hidden until focused) precedes the
  sidebar in `AppShell`.
- The sidebar's disabled placeholder links (`Dashboard`, `Settings`) render
  as non-interactive `<div aria-disabled="true">`, not disabled `<a>` tags
  (anchors can't be meaningfully disabled).
- Icon-only buttons (theme toggle, mobile menu trigger) have explicit
  `aria-label`s.
- Form fields use `<Label htmlFor>` pairing and `aria-invalid` tied to
  react-hook-form's error state.
- Every animation respects `prefers-reduced-motion`, as above.
