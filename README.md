# Turuq Warehouse Console

A Next.js frontend technical assessment for Turuq — a small, calm, minimal
web app for a **Warehouse Moderator** to browse and update product records.
Built by Joshua.

**Live demo:** https://turuq-frontend-assessment.vercel.app

Also runs locally at `http://localhost:3000` after setup below. Full
design/build notes are in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md); a
from-scratch explanation of every Next.js concept used (aimed at a Flutter
developer) is in
[`docs/NEXTJS_FOR_FLUTTER_DEVS.md`](docs/NEXTJS_FOR_FLUTTER_DEVS.md).

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19.2, TypeScript |
| Styling / theme | Tailwind CSS v4, CSS-variable design tokens, `next-themes` |
| Components | shadcn/ui (Radix UI primitives) |
| Motion | `motion` (Framer Motion) |
| 3D | `three`, `@react-three/fiber`, `@react-three/drei` (Home hero only) |
| Forms | `react-hook-form` + `zod` |
| Data | `https://6776992512a55a9a7d0c4868.mockapi.io/products` (shared demo API) |

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No environment
variables are required — see [`.env.example`](.env.example) if you want to
point at a different products API for local testing.

```bash
npm run lint    # ESLint (flat config)
npx tsc --noEmit  # Type-check
npm run build   # Production build (Turbopack)
npm run start   # Serve the production build
```

## Requirements checklist

Every bullet from the assessment brief, and where it's implemented:

**Main features**
- ✅ 5 basic cards on the root page (Name, Age, Email, Phone, University &
  Graduation) — [`app/page.tsx`](app/page.tsx),
  [`components/home/profile-card.tsx`](components/home/profile-card.tsx),
  data in [`lib/profile-data.ts`](lib/profile-data.ts).
- ✅ Consistent side navigation between `/` and `/products`, with
  "Dashboard"/"Settings" placeholders for future pages (real "coming soon"
  stub pages with a "Soon" badge, not dead links) —
  [`components/layout/side-nav.tsx`](components/layout/side-nav.tsx),
  [`components/layout/mobile-nav.tsx`](components/layout/mobile-nav.tsx),
  [`lib/nav-items.ts`](lib/nav-items.ts),
  [`app/dashboard/page.tsx`](app/dashboard/page.tsx),
  [`app/settings/page.tsx`](app/settings/page.tsx).
- ✅ `/products` page listing all warehouse products, fetched from the
  mockapi endpoint with proper async handling (Server Component `await`,
  shimmering `loading.tsx` skeleton, `error.tsx` boundary) —
  [`app/products/page.tsx`](app/products/page.tsx). Built to perform at any
  dataset size, not just 100 records — see "Pagination, filtering &
  performance" below.

**Product details page**
- ✅ `/products/[id]` shows ID, Name, Variant, Price —
  [`components/products/product-summary.tsx`](components/products/product-summary.tsx).
- ✅ A form below with fields for all product details; submitting reflects
  the change in the summary above immediately —
  [`components/products/product-edit-form.tsx`](components/products/product-edit-form.tsx),
  [`components/products/product-detail-client.tsx`](components/products/product-detail-client.tsx).
- ✅ Variant is a searchable dropdown seeded with the standard sizes, not a
  free-text field — with a "Create" option for a variant that isn't in the
  list yet, so it never blocks on an unexpected size/type —
  [`components/products/variant-combobox.tsx`](components/products/variant-combobox.tsx).
- ✅ Kept minimal by design — no 3D, no heavy motion, just the summary and
  the form.

**Assessment guidelines**
- ✅ Server Components by default everywhere data is fetched (`app/page.tsx`,
  `app/products/page.tsx`, `app/products/[id]/page.tsx` are all Server
  Components; only the interactive leaves — nav links, theme toggle, the
  3D hero, the form — are `'use client'`).
- ✅ Server Action for the product update —
  [`actions/product-actions.ts`](actions/product-actions.ts).
- ✅ Radix UI via shadcn/ui for accessible primitives (Card, Sheet, Input,
  Label, Badge, Tooltip, Switch, Sonner toasts).
- ✅ Modular, reusable components — see the `components/` tree, organized by
  feature (`layout/`, `home/`, `products/`, `motion/`, `ui/`).
- ✅ Comments explain *why*, not *what*, throughout — especially anywhere a
  Next.js concept is non-obvious coming from another framework.

**Bonus points**
- ✅ Dark/light theme toggle, visible in the sidebar on every route,
  persisted across sessions via `next-themes` (localStorage + a
  no-flash blocking script).
- ✅ Interactive/animated details: 3D hero on Home (auto-rotating,
  mouse-parallax "crates," fades on scroll), scroll-reveal on cards and the
  product grid, mouse-tilt on the profile cards, an animated active-nav
  pill, page-enter transitions, and a highlight flash on the product
  summary when it updates — all gated behind `prefers-reduced-motion`.

## Pagination, filtering & performance at scale

`/products` is built around one rule: the amount of data fetched and
rendered per request stays constant, whether the warehouse has 100 products
or 10 million.

- **Real server-side pagination** (`?page=`) — only one page (24 items) is
  ever fetched per request, via the mockapi API's own `page`/`limit`
  params. Numbered pagination with ellipsis for many pages —
  [`components/products/product-pagination.tsx`](components/products/product-pagination.tsx)
  — is plain server-rendered `<Link>`s, so paging works with zero extra
  client JavaScript.
- **Server-side search & filtering** — the search box (by product name)
  and the variant filter both delegate to the API's own query params
  (`productName`, `productVariant` — confirmed with `curl` that these do
  real partial/exact matching server-side), not client-side filtering over
  an in-memory array.
- **Server-side sorting** (`sortBy`/`order`) — same story.
- **Debounced search** — typing fast doesn't fire a request per keystroke;
  [`lib/use-debounced-callback.ts`](lib/use-debounced-callback.ts) waits
  400ms after the last keystroke before updating the URL (which is what
  triggers the actual re-fetch).
- **No jarring reload on every filter change** — filter/sort/page changes
  go through React's `startTransition`, so Next.js keeps the *current*
  results on screen (with a small pending spinner in the search box) while
  the new page loads, instead of flashing to a full loading skeleton.
- **Shimmer loading state** — the shared `Skeleton` component
  ([`components/ui/skeleton.tsx`](components/ui/skeleton.tsx)) has a moving
  gradient sweep, shown on a hard/first load of `/products`.

One limitation is inherent to this specific demo API rather than the
approach: it doesn't expose a total-count header, so computing "page 3 of
N" costs a second, more heavily-cached request. Full reasoning in
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) (see "Pagination, filtering &
sorting"). A price-range filter was deliberately left out — `curl` confirmed this API
doesn't support `_gte`/`_lte`-style range queries, and a client-side-only
range filter would silently give wrong results once real pagination is in
play (it could only ever filter the current page, not the whole
collection).

## Known limitation: the shared demo API

`https://6776992512a55a9a7d0c4868.mockapi.io/products` is shared by every
candidate taking this assessment. Verified directly with `curl` while
building this:

- `GET /products/:id` **404s for every id**, including ones that clearly
  exist in the `GET /products` list response. `lib/api.ts`'s `getProduct`
  works around this by fetching the list (already cached, revalidated once
  a minute) and finding the match in memory, rather than depending on the
  broken route.
- `PUT /products/:id` **also 404s**. The edit form still works as the brief
  requires — submitting reflects the change in the summary immediately —
  but the write to the shared backend itself doesn't persist. The UI is
  honest about this: a toast says the change is shown locally because the
  demo API didn't confirm the save, instead of silently pretending it
  worked. See `updateProductRemote` in `lib/api.ts` and `updateProduct` in
  `actions/product-actions.ts`.
- The API returns `id` as a JSON **number** (`"id": 1`), not a string, even
  though it's used as a string throughout the app (URLs, comparisons).
  `lib/api.ts` normalizes this once, at the fetch boundary.

## Project structure

```
app/                    Routes (App Router)
  page.tsx              Home — hero + 5 profile cards
  products/page.tsx      Product list (paginated/filtered/sorted)
  products/[id]/page.tsx Product detail + edit
  dashboard/, settings/  "Coming soon" nav placeholders
actions/                Server Actions
components/
  layout/               Shell, side nav, mobile nav, theme toggle, coming-soon stub
  home/                 Hero scene (3D), profile cards
  products/             Product card/grid/filters/pagination/summary/form
  motion/               Reveal + tilt animation wrappers
  ui/                   shadcn/ui primitives
lib/                    Types, API client, static data, debounce hook, utils
docs/                   Architecture notes, Flutter-to-Next.js guide, submission checklist
```
