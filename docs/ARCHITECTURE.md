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
| `components/products/product-detail-client.tsx`, `product-edit-form.tsx`, `variant-combobox.tsx` | Client | Local state for the live-updating summary, form handling, dropdown open state |
| `components/products/product-card.tsx`, `home/profile-card.tsx`, `product-grid.tsx` | Server | Pure presentational, no interactivity of their own |
| `components/products/product-filters.tsx` | Client | Debounced input, `useTransition`, reads/writes the URL |
| `components/products/product-pagination.tsx` | Server | Plain `<Link>`s built from `searchParams` — no client state needed |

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

- `getProducts(query)` fetches **one page** of results with `next: {
  revalidate: 60 }` — see "Pagination, filtering & sorting" below for the
  full design; the short version is that the payload size stays constant
  regardless of how many products exist.
- `getProduct(id)` does **not** call `GET /products/:id` — that route is
  broken on this shared demo API (confirmed with `curl`; see the README's
  "Known limitation" section). It fetches the full list (cached) and finds
  the match in memory instead.
- Both normalize the API's numeric `id` field to a string once, at the
  boundary (`normalizeProduct`), so the rest of the app can trust
  `Product.id: string` without re-checking.

Because `getProducts()` is `await`-ed directly inside a Server Component,
Next.js automatically wraps the route in a Suspense boundary using
`loading.tsx` as the fallback — there's no manual "isLoading" state to wire
up, unlike a typical client-fetched app.

## Pagination, filtering & sorting — and why it's built this way

The brief only asks for "displays all products in the warehouse," but a
list has to stay fast whether the warehouse has 100 SKUs or 10 million, so
`/products` is built around one rule: **the amount of data fetched and
rendered per request never grows with the size of the collection.**

**What changed from a naive approach.** An earlier version of this page
fetched the *entire* product list once and did search/sort in the browser
with `useState`/`useMemo`. That's fine at 100 records and actively wrong at
scale — every visit re-downloads and re-renders the whole dataset, no
matter how many records actually exist. `/products` now fetches only the
current page:

```
URL: /products?q=chair&variant=Small&sort=price-asc&page=2
                 │        │            │             │
                 │        │            │             └─ which page (small, constant-size fetch)
                 │        │            └─ delegated to the API (sortBy/order)
                 │        └─ delegated to the API (productVariant, exact)
                 └─ delegated to the API (productName, partial match — confirmed via curl)
```

`lib/api.ts`'s `getProducts(query)` builds these as real query params on
the mockapi request — `page`/`limit`/`productName`/`productVariant`/
`sortBy`/`order` are all handled server-side by the API itself (verified
directly with `curl`, including that filter + sort + pagination compose
correctly together). Nothing is fetched-then-filtered client-side anymore.

**The one gap: total count.** This specific demo API doesn't expose a
total-count header or a lightweight count endpoint, so there's no cheap
way to know "page 3 of how many?" without asking. `getProducts` works
around this with a second, separately-cached request (`revalidate: 300`,
5 minutes, vs. 60 seconds for the actual page data) that applies the same
filters with a large limit, and takes `.length`. That request's cost scales
with the *filtered* result size, not the page size — an honest limitation
of this particular backend, not of the pagination approach. A real API
would return the total alongside the page of data (e.g. an
`X-Total-Count` header), and `getProducts`'s return shape
(`{ items, totalCount, page, limit, totalPages }`) is written so that swap
wouldn't require changing anything downstream — `ProductPagination` and
`ProductFilters` only ever consume that shape, never the raw fetch.

**Filtering was scoped to what the API actually supports.** `curl` testing
confirmed `productName` (partial match) and `productVariant` (exact match)
work, and `sortBy`/`order` (not `_sort`/`_order` — that's json-server's
convention, not this API's) work. A `productPrice_gte`/`_lte` range filter
does **not** work (confirmed 404) — rather than fake a partially-working
price range client-side against only the current page (which would
silently give wrong results once real pagination is in play), that filter
was left out entirely. Search + variant + sort is the "advanced filter"
set that's actually backed correctly end-to-end.

**Debouncing.** `ProductFilters` calls `router.replace` — a real
navigation, whether against this mock API or a production one — so typing
"wireless mouse" character-by-character must not fire a request per
keystroke. `lib/use-debounced-callback.ts` delays the URL update until
400ms after the last keystroke. The variant/sort `<Select>`s skip the
debounce — a discrete choice doesn't need one.

**Why the grid doesn't flash to a loading skeleton on every filter
change.** `commitParams` in `product-filters.tsx` wraps `router.replace`
in `startTransition`. That's the specific mechanism (not just avoiding a
React warning) that lets Next.js keep the *previous* render on screen —
dimmed only by whatever `isPending` affordance the component chooses to
show — while the server re-fetches with new params, instead of unmounting
to `loading.tsx`. `loading.tsx`'s shimmer is what a *hard* entry into
`/products` sees (first visit, full reload, or before hydration); soft
filter/sort/page changes never hit it once JS has loaded.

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

**The Variant field is a creatable combobox, not a plain text input.**
`VariantCombobox` (Popover + cmdk `Command`, `shouldFilter={false}` so the
component controls its own filtering instead of fighting cmdk's built-in
fuzzy match) is wired into `ProductEditForm` via react-hook-form's
`Controller` rather than `register`, since it isn't a native `<input>`.
It's seeded with `PRODUCT_VARIANTS` (the same fixed list the `/products`
filter dropdown uses) but lets you type something else and "Create" it.
New variants only exist for that component's lifetime — there's no
variant-catalog endpoint on the demo API to persist a growing list to, and
deliberately no attempt to sync a newly-created variant back into the
`/products` filter dropdown's options, which stays scoped to the fixed set.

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
- The sidebar's `Dashboard`/`Settings` placeholders are real, reachable
  routes (`app/dashboard`, `app/settings` — simple "coming soon" screens)
  with a "Soon" badge, not disabled/dead links — a keyboard or screen
  reader user can still reach and understand them.
- Icon-only buttons (theme toggle, mobile menu trigger) have explicit
  `aria-label`s, as do the search input and each filter `<Select>`.
- Form fields use `<Label htmlFor>` pairing and `aria-invalid` tied to
  react-hook-form's error state.
- Every animation respects `prefers-reduced-motion`, as above.
