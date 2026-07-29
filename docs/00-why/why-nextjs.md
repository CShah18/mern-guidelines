# Why Next.js

> Next.js is a React framework that provides server-side rendering, static generation, file-based routing, and full-stack capabilities out of the box.

## Purpose

Next.js solves the "assembly required" problem of React. While React is a UI library, Next.js is a complete framework that provides routing, rendering strategies, API routes, and production optimizations without requiring developers to make dozens of tooling decisions.

## Why It Exists

### The Problem with Plain React

1. **No built-in routing**: React has no router — you must choose and configure one
2. **Client-side only**: SPAs are invisible to search engines and slow on first load
3. **No server rendering**: React alone can't render HTML on the server
4. **Manual optimization**: Code splitting, image optimization, font loading — all manual
5. **No API layer**: Need a separate backend server
6. **Build tool complexity**: Webpack/Vite configuration is on the developer

### What Next.js Provides

- **File-based routing** with the App Router
- **Multiple rendering strategies**: SSR, SSG, ISR, streaming
- **React Server Components** support
- **API Routes** for backend logic
- **Automatic code splitting** per route
- **Built-in image optimization** (`next/image`)
- **Middleware** for edge computing
- **Zero-config** TypeScript, ESLint, and more

## Problems It Solves

| Problem | How Next.js Solves It |
|---------|----------------------|
| SEO for React apps | Server-side rendering produces HTML crawlers can read |
| Slow initial page load | Server rendering + streaming sends content faster |
| Routing complexity | File-based routing — create a file, get a route |
| API server needed | API Routes / Route Handlers built in |
| Image performance | `next/image` with lazy loading, resizing, WebP |
| Build configuration | Zero-config with sensible defaults |
| Data fetching patterns | Server Components fetch data on the server |

## How It Works

### Rendering Strategies

```mermaid
flowchart TD
    A[Page Request] --> B{Rendering Strategy?}
    B -->|SSR| C[Server renders HTML per request]
    B -->|SSG| D[HTML generated at build time]
    B -->|ISR| E[Static + revalidated after N seconds]
    B -->|CSR| F[JavaScript renders in browser]
    B -->|Streaming| G[Server streams HTML progressively]

    C --> H[Dynamic, always fresh]
    D --> I[Fastest, CDN-cached]
    E --> J[Best of both worlds]
    F --> K[Interactive, no server needed]
    G --> L[Fast TTFB + progressive loading]
```

### App Router Architecture

```typescript
// app/page.tsx — Home page (Server Component by default)
export default async function HomePage() {
  const products = await db.product.findMany();

  return (
    <main>
      <h1>Products</h1>
      <ProductList products={products} />
    </main>
  );
}

// app/products/[id]/page.tsx — Dynamic route
export default async function ProductPage({
  params,
}: {
  params: { id: string };
}) {
  const product = await db.product.findUnique({
    where: { id: params.id },
  });

  if (!product) notFound();

  return <ProductDetail product={product} />;
}
```

### Server Components vs Client Components

```typescript
// Server Component (default) — runs on the server
// ✅ Can access database directly
// ✅ Can use async/await at the top level
// ❌ Cannot use useState, useEffect, event handlers
async function ServerComponent() {
  const data = await fetch('https://api.example.com/data');
  return <div>{data}</div>;
}

// Client Component — runs in the browser
// ✅ Can use hooks, event handlers, browser APIs
// ❌ Cannot access database or server resources
'use client';
function ClientComponent() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

## When to Use Next.js

- ✅ SEO-critical applications (e-commerce, blogs, marketing sites)
- ✅ Full-stack applications (frontend + API in one project)
- ✅ Content-heavy websites with dynamic and static pages
- ✅ Applications needing multiple rendering strategies
- ✅ Teams wanting zero-config React with best practices built in
- ✅ Projects deployed on Vercel (optimized hosting)

## When NOT to Use Next.js

- ❌ Pure API backends (use Express, Fastify, or NestJS)
- ❌ Highly interactive SPAs with no SEO needs (use Vite + React)
- ❌ Simple static sites with no React (use Astro or Hugo)
- ❌ When you need full control over server configuration
- ❌ Micro-frontends (Next.js assumes it owns the entire page)
- ❌ When the team isn't comfortable with React

## Alternatives & Trade-offs

| Framework | Strength | Weakness vs Next.js |
|-----------|----------|-------------------|
| Vite + React | Simpler, lighter, full control | No SSR, no file routing, no API routes |
| Remix | Better data mutations, nested routing | Smaller ecosystem, fewer hosting options |
| Astro | Content-first, island architecture | Not a full SPA framework |
| Gatsby | GraphQL data layer, plugin ecosystem | Slow builds, losing market share |
| Nuxt (Vue) | Similar to Next.js but for Vue | Different ecosystem (Vue vs React) |
| SvelteKit | Svelte-based, smaller bundles | Smaller ecosystem than React |

### Next.js Trade-offs

| Advantage | Cost |
|-----------|------|
| Full-stack in one project | Tighter coupling between frontend/backend |
| Server Components | Mental model complexity (server vs client boundary) |
| Vercel-optimized | Some features work best on Vercel |
| Zero config | Less control when you need to customize |
| File-based routing | Can't do complex routing patterns easily |

## Production Examples

| Company | Use Case |
|---------|----------|
| Vercel | Company behind Next.js, uses it for vercel.com |
| Netflix | Jobs portal, top-of-funnel pages |
| TikTok | Web application |
| Twitch | Marketing and help pages |
| Hulu | Streaming service website |
| Nike | E-commerce storefront |
| Notion | Marketing website |
| Washington Post | News delivery |

## Architecture

```mermaid
graph TB
    subgraph "Next.js Application"
        subgraph "App Router"
            A[Layout] --> B[Page]
            A --> C[Loading]
            A --> D[Error]
            B --> E[Server Components]
            B --> F["Client Components ('use client')"]
        end

        subgraph "Data Layer"
            E --> G[Database/ORM]
            E --> H[External APIs]
            F --> I[API Routes]
            I --> G
        end

        subgraph "Infrastructure"
            J[Middleware] --> A
            K[Edge Runtime] --> J
        end
    end

    L[CDN] --> K
    M[User Browser] --> L
```

## Performance Considerations

### Built-in Optimizations

1. **Automatic code splitting**: Each route loads only its code
2. **Image optimization**: `next/image` resizes, compresses, serves WebP
3. **Font optimization**: `next/font` eliminates layout shift
4. **Script optimization**: `next/script` controls loading priority
5. **Prefetching**: Links are prefetched when visible in viewport

### Performance Patterns

```typescript
// Streaming with Suspense — show content progressively
import { Suspense } from 'react';

export default function DashboardPage() {
  return (
    <div>
      <h1>Dashboard</h1>
      {/* This loads instantly */}
      <WelcomeMessage />

      {/* This streams in when ready */}
      <Suspense fallback={<Loading />}>
        <SlowDataComponent />
      </Suspense>
    </div>
  );
}

// Static Generation with revalidation (ISR)
export const revalidate = 60; // Revalidate every 60 seconds

export default async function ProductsPage() {
  const products = await getProducts();
  return <ProductList products={products} />;
}
```

## Security Considerations

- **Server Components** keep sensitive logic (API keys, DB queries) off the client
- **Environment variables**: Only `NEXT_PUBLIC_*` vars are exposed to the browser
- **API Routes** should validate input and authenticate requests
- **Middleware** can enforce authentication at the edge
- **CSRF protection**: Use the `next-csrf` package or implement tokens

```typescript
// ❌ Bad: API key exposed to client
// .env
NEXT_PUBLIC_API_SECRET=sk_secret_key  // DON'T DO THIS

// ✅ Good: Server-only environment variable
// .env
API_SECRET=sk_secret_key  // Only accessible in Server Components & API Routes
```

## Debugging Tips

- **Build errors**: Run `npx next build` locally before deploying
- **Hydration mismatch**: Server and client HTML must match — check for browser-only code in Server Components
- **"use client" errors**: If you use hooks/events, add `'use client'` at the top of the file
- **Slow builds**: Check for large dependencies, optimize images, use `next/dynamic` for heavy components
- **Caching issues**: Next.js aggressively caches — use `revalidatePath()` or `revalidateTag()` to bust cache

## FAQ

### Next.js or Vite + React?

Use **Next.js** if you need SEO, server-side rendering, or a full-stack solution. Use **Vite + React** for internal tools, dashboards, or apps behind authentication where SEO doesn't matter.

### Do I need Vercel to use Next.js?

No. Next.js can be self-hosted with `next start`, deployed in a Docker container, or hosted on AWS, GCP, or any Node.js server. However, some features (like ISR, edge middleware) work best on Vercel.

### App Router or Pages Router?

**App Router.** It's the future of Next.js and supports React Server Components. Pages Router is stable but in maintenance mode.

### Should I use Server Components for everything?

No. Use Server Components for data fetching and static content. Use Client Components for interactivity (forms, state, event handlers, browser APIs).

## Interview Questions

1. **Explain the difference between SSR, SSG, ISR, and CSR in Next.js.**
   - SSR: Server renders HTML per request (dynamic). SSG: HTML generated at build time (static). ISR: Static with background revalidation. CSR: JavaScript renders in the browser (SPA behavior).

2. **What are React Server Components and how do they differ from SSR?**
   - Server Components run on the server and send serialized UI (not HTML) to the client. They never ship JavaScript to the browser. SSR renders HTML on the server but still ships component JavaScript for hydration.

3. **Explain the `'use client'` directive.**
   - It marks a component as a Client Component, meaning it will be hydrated in the browser and can use hooks, event handlers, and browser APIs. Without it, components are Server Components by default in the App Router.

4. **How does Next.js handle caching?**
   - Next.js caches at multiple levels: full route cache (static pages), data cache (fetch results), router cache (client-side navigation). Each can be configured with revalidation strategies.

5. **What is middleware in Next.js?**
   - Middleware runs before a request is completed, at the edge. It can rewrite, redirect, modify headers, or enforce authentication. It runs on the Edge Runtime (limited Node.js APIs).

## Checklist

- [ ] App Router used for new projects
- [ ] Server Components used for data fetching
- [ ] Client Components used only where interactivity is needed
- [ ] `next/image` used for all images
- [ ] `next/font` used for custom fonts
- [ ] Environment variables properly scoped (no secrets in `NEXT_PUBLIC_*`)
- [ ] Loading and error states implemented per route
- [ ] Metadata (title, description) set for every page
- [ ] Caching strategy defined (static vs dynamic vs revalidated)
- [ ] Production build tested locally before deployment

## References

- [Next.js Documentation](https://nextjs.org/docs)
- [Next.js GitHub](https://github.com/vercel/next.js)
- [Next.js Learn](https://nextjs.org/learn)
- [Vercel Blog](https://vercel.com/blog)
