# SSR vs CSR vs SSG vs ISR vs PPR

> Understanding rendering strategies to choose the right approach for each page in your application.

## Purpose

Different pages have different needs. A marketing landing page needs SEO and fast initial load. A dashboard needs rich interactivity. Understanding rendering strategies lets you choose the optimal approach per page, not per application.

---

## Quick Comparison

| Strategy | Rendered | SEO | TTFB | Interactivity | Data Freshness | Hosting |
|----------|----------|-----|------|---------------|----------------|---------|
| CSR | Browser | ❌ Poor | ⚡ Fast | ⚡ Best | 🔄 Client fetch | Static CDN |
| SSR | Server (per request) | ✅ Best | 🐌 Slower | ✅ Good | ✅ Always fresh | Node server |
| SSG | Build time | ✅ Best | ⚡ Fastest | ✅ Good | ❌ Stale until rebuild | Static CDN |
| ISR | Build + revalidation | ✅ Best | ⚡ Fast | ✅ Good | ✅ Configurable | Node server |
| PPR | Partial (static + dynamic) | ✅ Best | ⚡ Fast | ✅ Good | ✅ Mixed | Node server |

---

## CSR — Client-Side Rendering

### How It Works

```mermaid
sequenceDiagram
    Browser->>Server: GET /dashboard
    Server->>Browser: Empty HTML + JavaScript bundle
    Browser->>Browser: JavaScript executes
    Browser->>API: Fetch data
    API->>Browser: JSON response
    Browser->>Browser: Render UI with data
```

### Code Example (React + Vite)

```tsx
function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <Spinner />;
  return <DashboardView data={data} />;
}
```

### When to Use
- ✅ Dashboards and admin panels (behind login, no SEO needed)
- ✅ Highly interactive applications (editors, tools)
- ✅ Internal applications
- ✅ When hosting on a static CDN (no Node.js server)

### When NOT to Use
- ❌ Public pages needing SEO
- ❌ Content-heavy pages (blogs, docs, e-commerce)
- ❌ Applications where initial load speed is critical

---

## SSR — Server-Side Rendering

### How It Works

```mermaid
sequenceDiagram
    Browser->>Server: GET /products
    Server->>Database: Fetch products
    Database->>Server: Products data
    Server->>Server: Render HTML with data
    Server->>Browser: Complete HTML (viewable immediately)
    Browser->>Browser: Hydrate (attach event handlers)
```

### Code Example (Next.js App Router)

```tsx
// app/products/page.tsx — Server Component (SSR by default if data changes)
export const dynamic = 'force-dynamic'; // Opt into SSR

export default async function ProductsPage() {
  const products = await db.product.findMany();

  return (
    <div>
      <h1>Products</h1>
      {products.map(p => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
```

### When to Use
- ✅ Pages with frequently changing data that need SEO
- ✅ Personalized content (user-specific pages)
- ✅ E-commerce product pages with dynamic pricing/availability
- ✅ Social media feeds

### When NOT to Use
- ❌ Static content that rarely changes (use SSG/ISR)
- ❌ When server cost is a concern (every request hits the server)
- ❌ Pages that don't need SEO

---

## SSG — Static Site Generation

### How It Works

```mermaid
sequenceDiagram
    participant Build as Build Process
    participant CDN as CDN
    participant Browser as Browser

    Build->>Database: Fetch all data
    Database->>Build: All data
    Build->>Build: Generate HTML for every page
    Build->>CDN: Upload static HTML files

    Browser->>CDN: GET /about
    CDN->>Browser: Pre-built HTML (instant!)
```

### Code Example (Next.js)

```tsx
// app/blog/[slug]/page.tsx
export async function generateStaticParams() {
  const posts = await db.post.findMany({ select: { slug: true } });
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function BlogPost({ params }: { params: { slug: string } }) {
  const post = await db.post.findUnique({ where: { slug: params.slug } });
  return <article><h1>{post.title}</h1><div>{post.content}</div></article>;
}
```

### When to Use
- ✅ Blogs and documentation
- ✅ Marketing and landing pages
- ✅ Content that changes infrequently
- ✅ When maximum performance is needed (CDN-served)

### When NOT to Use
- ❌ Pages with frequently changing data
- ❌ User-specific/personalized content
- ❌ Applications with thousands of dynamic pages (build time too long)

---

## ISR — Incremental Static Regeneration

### How It Works

```mermaid
sequenceDiagram
    Browser->>CDN: GET /products/123
    alt Cache is fresh
        CDN->>Browser: Cached HTML (instant)
    else Cache is stale
        CDN->>Browser: Stale HTML (still instant)
        CDN->>Server: Background revalidation
        Server->>Database: Fetch fresh data
        Database->>Server: Fresh data
        Server->>CDN: New HTML (for next request)
    end
```

### Code Example (Next.js)

```tsx
// app/products/page.tsx
export const revalidate = 60; // Revalidate every 60 seconds

export default async function ProductsPage() {
  const products = await db.product.findMany();
  return <ProductList products={products} />;
}
```

### When to Use
- ✅ E-commerce catalogs (products change but not every second)
- ✅ News sites (articles are mostly static with occasional updates)
- ✅ Any page where "slightly stale" data is acceptable
- ✅ High-traffic pages that would overload SSR

### When NOT to Use
- ❌ Real-time data (stock prices, live scores)
- ❌ User-specific content
- ❌ Pages where stale data causes problems (inventory counts)

---

## PPR — Partial Prerendering (Next.js 14+)

### How It Works

PPR combines static and dynamic rendering in a SINGLE page. The static shell is served instantly from CDN, then dynamic parts stream in.

```mermaid
sequenceDiagram
    Browser->>CDN: GET /dashboard
    CDN->>Browser: Static shell (header, nav, skeleton)
    Note over Browser: User sees layout instantly!
    Browser->>Server: Stream dynamic content
    Server->>Database: Fetch user data
    Database->>Server: User data
    Server->>Browser: Dynamic content streams in
    Note over Browser: Dashboard data appears progressively
```

### Code Example

```tsx
// app/dashboard/page.tsx
import { Suspense } from 'react';

// Static shell — prerendered at build time
export default function DashboardPage() {
  return (
    <div>
      <h1>Dashboard</h1>                    {/* Static ✅ */}
      <NavigationBar />                      {/* Static ✅ */}

      <Suspense fallback={<ChartSkeleton />}>
        <RevenueChart />                     {/* Dynamic — streams in */}
      </Suspense>

      <Suspense fallback={<TableSkeleton />}>
        <RecentOrders />                     {/* Dynamic — streams in */}
      </Suspense>
    </div>
  );
}
```

### When to Use
- ✅ Pages with a mix of static and dynamic content
- ✅ Dashboards with static layout but dynamic data
- ✅ E-commerce pages (static product info + dynamic pricing/reviews)

---

## Decision Tree

```mermaid
flowchart TD
    A[New Page] --> B{Needs SEO?}
    B -->|No| C[CSR]
    B -->|Yes| D{Data changes how often?}
    D -->|Never/Rarely| E[SSG]
    D -->|Every few minutes/hours| F[ISR]
    D -->|Every request| G{Personalized?}
    G -->|Yes| H[SSR]
    G -->|No| F
    D -->|Mix of static + dynamic| I[PPR]
```

## FAQ

### Can I mix rendering strategies in one app?

**Yes!** Next.js allows different rendering strategies per page. Your marketing pages can be SSG, product pages ISR, and dashboards CSR — all in the same application.

### What is hydration?

The process of attaching JavaScript event handlers to server-rendered HTML in the browser. The HTML is visible immediately (from SSR/SSG), then becomes interactive after hydration completes.

### What is streaming SSR?

Instead of waiting for ALL data to be ready before sending HTML, the server sends the HTML shell immediately and streams in dynamic parts as they become ready. This dramatically improves Time to First Byte (TTFB).

## Interview Questions

1. **Explain the difference between SSR and SSG.** — SSR generates HTML on every request (dynamic, always fresh). SSG generates HTML at build time (static, fastest, CDN-cached). SSR requires a Node.js server; SSG can be hosted on any static hosting.

2. **What is ISR and why is it useful?** — Incremental Static Regeneration serves static pages that revalidate in the background after a configurable time. It combines SSG's speed with SSR's freshness.

3. **What is the hydration mismatch problem?** — When server-rendered HTML doesn't match what the client renders, React throws a hydration error. Caused by browser-only APIs (window, localStorage), random values, or different timestamps.

4. **How would you decide which rendering strategy to use for an e-commerce site?** — Home/marketing: SSG. Product catalog: ISR (revalidate every 5 min). Product detail: ISR or PPR (static info + dynamic pricing). Cart/checkout: CSR. Search results: SSR.

## Checklist

- [ ] Rendering strategy chosen per page, not per app
- [ ] SEO-critical pages use SSR, SSG, or ISR
- [ ] Dashboard/admin pages use CSR
- [ ] Frequently accessed static content uses SSG/ISR with CDN
- [ ] Dynamic content uses Suspense for streaming
- [ ] Hydration mismatches tested and resolved

## References

- [Next.js Rendering](https://nextjs.org/docs/app/building-your-application/rendering)
- [Patterns.dev — Rendering Patterns](https://www.patterns.dev/posts/rendering-patterns)
