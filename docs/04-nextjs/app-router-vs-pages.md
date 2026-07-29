# App Router vs Pages Router

> Understanding the shift in Next.js architecture from `pages/` to `app/`.

## The Paradigm Shift

Next.js 13 introduced the App Router (`app/` directory), which fundamentally changed how Next.js applications are built, introducing React Server Components as the default.

| Feature | Pages Router (`pages/`) | App Router (`app/`) |
|---------|-------------------------|---------------------|
| Routing | File-system (`pages/about.js`) | Folders + `page.tsx` (`app/about/page.tsx`) |
| Default Component | Client-side (hydrated) | React Server Component (no client JS) |
| Layouts | Cumbersome (custom `_app.js` logic) | Native (`layout.tsx` files can be nested) |
| Data Fetching | `getServerSideProps`, `getStaticProps` | Standard `fetch()` with caching options |
| Loading States | Custom logic | Native (`loading.tsx` + Suspense) |
| Error Handling | Custom boundary | Native (`error.tsx`) |

## Pages Router (Legacy approach)

```tsx
// pages/products/[id].tsx
import { GetServerSideProps } from 'next';

export default function ProductPage({ product }) {
  return <div>{product.name}</div>;
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { id } = context.params;
  const res = await fetch(`https://api.example.com/products/${id}`);
  const product = await res.json();
  
  return { props: { product } };
}
```

## App Router (Modern approach)

```tsx
// app/products/[id]/page.tsx

// Look ma, no getServerSideProps! Just an async React component.
export default async function ProductPage({ params }: { params: { id: string } }) {
  const res = await fetch(`https://api.example.com/products/${params.id}`);
  const product = await res.json();
  
  return <div>{product.name}</div>;
}
```

## The App Router File Conventions

In the App Router, folders define routes, and specific files define the UI for that route segment:

- `page.tsx`: The unique UI of a route (publicly accessible).
- `layout.tsx`: Shared UI for a segment and its children (preserves state on navigation).
- `loading.tsx`: Loading UI for a segment (wraps `page.tsx` in `<Suspense>`).
- `error.tsx`: Error UI for a segment (wraps `page.tsx` in an Error Boundary).
- `not-found.tsx`: 404 UI for a segment.
- `route.ts`: Server-side API endpoint (replaces `pages/api`).

```
app/
├── layout.tsx         // Global layout (html, body)
├── page.tsx           // '/' route
├── loading.tsx        // Loading state for '/'
└── dashboard/
    ├── layout.tsx     // Layout specifically for '/dashboard' and children
    ├── page.tsx       // '/dashboard' route
    ├── error.tsx      // Error boundary for dashboard
    └── settings/
        └── page.tsx   // '/dashboard/settings' route
```

## SEO Comparison: Why Next.js and Which is Better?

**First and foremost: Next.js as a framework is exceptionally good for SEO.** 
Unlike traditional React Single Page Applications (SPAs) which send a nearly blank HTML file to the browser and require the client to fetch data and render the page (which search engine crawlers struggle with), Next.js pre-renders pages on the server. This ensures that crawlers instantly see the fully formed HTML content, resulting in significantly better indexing and search rankings.

When comparing the two Next.js routing paradigms, the **App Router is superior** due to its modern architecture, although both can achieve excellent SEO.

### Why App Router wins for SEO:
1. **React Server Components by Default**: In the App Router, components run on the server and send pure HTML to the client by default. This means search engine crawlers (like Googlebot) instantly see the fully rendered page content without having to execute any JavaScript.
2. **Metadata API**: The App Router introduces a powerful, native Metadata API. Instead of manually injecting `<title>` and `<meta>` tags using the `next/head` component (Pages Router), you simply export a `metadata` object or `generateMetadata` function from your `page.tsx` or `layout.tsx`. Next.js automatically handles streaming this to the `<head>`.
3. **Streaming and Faster LCP**: Because the App Router supports streaming UI, the initial HTML (and `<head>` tags) are sent to the browser faster, improving Time to First Byte (TTFB) and Largest Contentful Paint (LCP) – key metrics in Google's Core Web Vitals ranking algorithm.

### Pages Router SEO:
The Pages Router achieves good SEO primarily through `getServerSideProps` (SSR) or `getStaticProps` (SSG), which also send fully rendered HTML to the client. However, managing complex layouts and injecting metadata via `next/head` is more verbose and less performant than the App Router's native streaming capabilities.

## Rule of Thumb for 2025+

**Always use the App Router for new projects.** The Pages Router is supported for backwards compatibility, but all new features and architectural improvements in Next.js are exclusively for the App Router.

## Interview Questions

1. **Why did Next.js introduce the App Router?** — To support React Server Components natively, enable nested layouts without re-rendering, improve data fetching (colocating fetch with the component), and simplify loading/error states.

2. **How does data fetching differ between App and Pages router?** — Pages router used page-level exports like `getServerSideProps`. App router allows any Server Component (even deep in the tree) to be `async` and fetch data directly.

## References
- [Next.js App Router Documentation](https://nextjs.org/docs/app)
