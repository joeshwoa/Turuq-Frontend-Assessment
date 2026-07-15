# Next.js, explained for a Flutter developer

You already know how to build apps — widgets, state, navigation, async data.
This doc maps each Next.js/React idea in this repo to the closest Flutter
equivalent, then points at the actual file where you can see it. Read it
alongside the code, not instead of it.

## 1. The big picture

Flutter compiles one Dart codebase to native widgets on every platform.
Next.js is a framework **on top of React**, and React's job is to turn
components into HTML/DOM. The twist Next.js adds — the one with no Flutter
equivalent — is that some of your components run **on a server**, producing
HTML before the browser ever sees them, while others run **in the browser**,
same as a normal single-page app. Both kinds are written in the same
language, in the same file tree, and you choose per-file which one you want.

## 2. Project structure

| Flutter | Next.js (this repo) |
|---|---|
| `pubspec.yaml` | `package.json` — dependencies + scripts |
| `flutter pub get` | `npm install` |
| `flutter run` (hot reload) | `npm run dev` (Fast Refresh — same idea, browser instead of a device) |
| `lib/` | `app/` (routes) + `components/` (widgets) + `lib/` (yes, we also have one — see below) |
| A `Widget` subclass | A React **component**: a function that returns JSX (HTML-like syntax in a `.tsx` file) |

Confusingly, this repo *also* has a `lib/` folder — that's just this
project's convention for "shared code that isn't a route or a component"
(types, the API client, static data). Same word, different meaning than
Flutter's `lib/`.

## 3. Components ≈ Widgets

```tsx
// components/products/product-card.tsx
export function ProductCard({ product }: { product: Product }) {
  return <Card>...</Card>;
}
```

This is structurally the same idea as a Flutter `StatelessWidget`: a
function of its props (here, plain function arguments instead of a
constructor) that returns a tree describing UI. JSX (`<Card>...</Card>`) is
just syntax sugar for nested function calls — same relationship as Flutter's
widget-tree-as-constructor-calls, different punctuation.

## 4. The new concept: Server vs. Client Components

This is the one idea with genuinely no Flutter analogue, because Flutter
apps don't have a "runs on the server and sends back finished markup" mode.

- **Server Component** (the default for every file in `app/` — no directive
  needed): runs once, on the server, when a page is requested. It can `await`
  data directly in the component body. It never re-renders in the browser and
  ships **zero JavaScript** for itself. Look at
  [`app/products/page.tsx`](../app/products/page.tsx) — `getProducts()` is
  awaited right in the component, no loading spinner logic anywhere.
- **Client Component** (`'use client'` at the top of the file): behaves like
  a normal React app you might have seen before — `useState`, event handlers,
  browser APIs. Look at
  [`components/layout/theme-toggle.tsx`](../components/layout/theme-toggle.tsx).

Rule of thumb used throughout this repo: **default to Server**, and only
add `'use client'` on the specific leaf component that truly needs
interactivity (a click handler, `useState`, `usePathname`, a WebGL canvas).
A Server Component can render a Client Component as a child; the reverse
isn't allowed.

**Closest Flutter feeling**: imagine if some widgets could only ever be
`build()`-time constants baked in before the app ships, and others were
normal interactive widgets — except here the split happens per HTTP
request, on your own server, not at compile time.

## 5. Routing: file paths ARE the routes

There's no `GoRouter`/`Navigator` route table to maintain. A file at
`app/products/[id]/page.tsx` **is** the route `/products/123` — the folder
name in square brackets is a dynamic segment, comparable to `:id` in
`GoRoute(path: '/products/:id')`.

```
app/page.tsx                   →  /
app/products/page.tsx          →  /products
app/products/[id]/page.tsx     →  /products/123, /products/456, ...
```

Special filenames Next.js recognizes automatically in any route folder:

| File | Flutter-ish equivalent |
|---|---|
| `page.tsx` | The actual screen |
| `layout.tsx` | A persistent wrapper (like a `Scaffold` that doesn't rebuild on navigation) |
| `loading.tsx` | What shows while an `async` `page.tsx` is awaiting — Next.js wraps it in a `Suspense` boundary for you |
| `error.tsx` | An error boundary for this route |
| `not-found.tsx` | Rendered when you call `notFound()` |
| `template.tsx` | Like `layout.tsx` but remounts every navigation — used here for the page-enter fade ([`app/template.tsx`](../app/template.tsx)) |

Navigating is `<Link href="/products">` (prefetches on hover, no full page
reload) instead of `Navigator.push`.

## 6. Fetching data: no `FutureBuilder` needed

In Flutter, showing async data means a `FutureBuilder` (or a state
notifier) juggling loading/error/data states yourself. In a Server
Component, you just `await`:

```tsx
// app/products/page.tsx (Server Component)
export default async function ProductsPage() {
  const products = await getProducts(); // real network call, runs on the server
  return <ProductGrid products={products} />;
}
```

While this awaits, Next.js shows `loading.tsx` automatically (via React
Suspense) — there's no `isLoading` boolean anywhere in this file. If
`getProducts()` throws, `error.tsx` catches it. That's the entire
loading/error story for this route.

## 7. State management

For the little bit of client-side state this app needs, there's no
Provider/Riverpod/Bloc — just React's built-in `useState`, scoped to the
component that needs it:

- [`components/products/product-detail-client.tsx`](../components/products/product-detail-client.tsx)
  holds `product` and `version` in `useState`, exactly like a
  `StatefulWidget`'s `setState` — except a state *update* triggers a
  re-render of that component and its children, not the whole subtree.
- Cross-cutting state that many components need without prop-drilling
  (Flutter's `InheritedWidget`/`Provider` use case) is **React Context** —
  `next-themes`' `ThemeProvider` in
  [`components/layout/theme-provider.tsx`](../components/layout/theme-provider.tsx)
  is exactly this pattern.

## 8. Server Actions ≈ calling your repository, minus the API route

Normally, a browser needs an HTTP endpoint to call to mutate data (a REST
route, a Dio call). A **Server Action** lets a Client Component call a
server-only async function *directly*, as if it were local — Next.js
handles the network request under the hood.

```tsx
// actions/product-actions.ts
"use server";
export async function updateProduct(id, prevState, formData) { /* runs on the server */ }
```

```tsx
// components/products/product-edit-form.tsx (Client Component)
const [state, formAction] = useActionState(updateProduct.bind(null, product.id), initialState);
```

Think of `updateProduct` as a repository method your form calls on submit —
except you never hand-wrote a `POST /api/products/:id` route for it; the
`"use server"` directive is what makes the function callable from the
browser at all.

## 9. Styling: Tailwind vs. Flutter's widget-based styling

Flutter styles by nesting widgets (`Padding`, `Container`, `TextStyle`).
Tailwind styles by stacking utility class names directly in `className`:

```tsx
<div className="flex flex-col gap-4 rounded-xl border p-6 md:flex-row">
```

Read it left to right: flex container, column layout, gap between children,
rounded corners, a border, padding — then `md:flex-row` says "switch to a
row layout at the `md` (768px+) breakpoint." Responsive design is inline,
per-property, rather than a separate `MediaQuery` check.

Colors aren't hardcoded hex values in components — they're semantic tokens
(`bg-primary`, `text-muted-foreground`, `bg-sidebar`) defined once in
[`app/globals.css`](../app/globals.css) with a light and a dark value each.
That's the entire dark-mode mechanism: components never check "is it dark
mode?", they just use `bg-background` and the CSS variable resolves
differently depending on whether `next-themes` has added a `dark` class to
`<html>`.

## 10. TypeScript, briefly

If you've used Dart's type system, TypeScript will feel familiar: types are
checked at compile/build time, erased at runtime, and inferred where
possible. `type Product = { id: string; productName: string; ... }`
([`lib/types.ts`](../lib/types.ts)) is the same idea as a Dart class made
purely of `final` fields — except TS types are structural (no explicit
`implements` needed) and don't exist once compiled to JS.

## 11. Where to look next

- Start at [`app/layout.tsx`](../app/layout.tsx) — the root wrapper every
  page shares.
- Then [`app/page.tsx`](../app/page.tsx) — the simplest page in the app.
- Then [`app/products/page.tsx`](../app/products/page.tsx) and
  [`app/products/[id]/page.tsx`](../app/products/[id]/page.tsx) — Server
  Components fetching real data.
- [`docs/ARCHITECTURE.md`](ARCHITECTURE.md) goes deeper on *why* each
  decision was made, once the above feels familiar.
