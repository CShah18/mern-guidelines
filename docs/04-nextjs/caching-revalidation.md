# Next.js Caching & Revalidation

> Controlling how data and pages are cached to balance performance with data freshness.

## The Next.js Cache Hierarchy

Next.js has aggressive caching by default. Understanding the four layers is critical.

1. **Request Memoization** (Lifetime: Single Render)
2. **Data Cache** (Lifetime: Persistent across deployments)
3. **Full Route Cache** (Lifetime: Persistent across deployments)
4. **Router Cache** (Lifetime: User session / Client-side)

---

## 1. Request Memoization (De-duplication)

React automatically memoizes `fetch` requests with the same URL and options during a single render pass.

```tsx
// Even if you call this 10 times in 10 different components on the same page,
// it only makes ONE actual network request.
async function getUser() {
  const res = await fetch('https://api.example.com/user/1');
  return res.json();
}
```

*Note: This only applies to the `fetch` API. If you use a database client (like Prisma), you need to use React's `cache()` function to memoize it.*

```tsx
import { cache } from 'react';
import prisma from '@/lib/prisma';

// Wrap DB calls in `cache` to get the same deduplication behavior as `fetch`
export const getUser = cache(async (id: string) => {
  return await prisma.user.findUnique({ where: { id } });
});
```

---

## 2. The Data Cache (Persistent Fetch Cache)

By default, Next.js caches the result of `fetch` across *all* requests and *all* users, permanently.

### Opting out of caching (SSR / Dynamic Data)

```tsx
// Force this fetch to run on EVERY request
const res = await fetch('https://api.example.com/data', { 
  cache: 'no-store' 
});
```

### Time-Based Revalidation (ISR)

```tsx
// Cache this data for 60 seconds. 
// After 60s, the next request gets stale data while Next.js fetches fresh data in the background.
const res = await fetch('https://api.example.com/data', { 
  next: { revalidate: 60 } 
});
```

### On-Demand Revalidation

Tag your fetch requests so you can invalidate them later (e.g., after a mutation).

```tsx
// 1. Fetch data with a tag
const res = await fetch('https://api.example.com/posts', { 
  next: { tags: ['posts'] } 
});

// 2. In a Server Action, revalidate that tag
import { revalidateTag } from 'next/cache';

export async function createPost() {
  await db.createPost();
  revalidateTag('posts'); // Purges cache. Next request will fetch fresh data.
}
```

---

## 3. Full Route Cache (Static Rendering)

At build time, Next.js tries to render routes statically (SSG). It caches the HTML payload and RSC payload.

### Dynamic vs Static Routes

A route becomes **Dynamic** (opts out of the Full Route Cache) if it uses dynamic functions like:
- `cookies()`
- `headers()`
- `searchParams` prop
- `fetch` with `cache: 'no-store'`

### Segment Config

You can force a whole route (page) to be dynamic or static at the top of the `page.tsx` or `layout.tsx` file:

```tsx
export const dynamic = 'force-dynamic'; // Force SSR (No route cache)
// or
export const revalidate = 3600; // Force ISR for the whole page (1 hour)
```

---

## 4. Router Cache (Client-side)

When navigating between pages in the browser, Next.js caches the RSC payload in memory.
- Dynamic routes cache for 30 seconds.
- Static routes cache for 5 minutes.

Use `router.refresh()` to manually invalidate the client cache and fetch fresh data from the server.

## Interview Questions

1. **Why might my data not update in Next.js after a mutation?** — Next.js aggressively caches `fetch` calls and static pages. You need to use `revalidatePath` or `revalidateTag` in your Server Action to clear the Data Cache and Full Route Cache for that specific data.

2. **What is the difference between `cache: 'no-store'` and `next: { revalidate: 0 }`?** — Conceptually similar, but `no-store` is standard fetch API telling the browser/proxy not to cache, whereas `revalidate: 0` is Next.js specific logic that tells Next.js not to use its internal Data Cache. Always use `cache: 'no-store'` for truly dynamic data.

3. **How do you memoize database queries since `fetch` caching doesn't apply to them?** — Import `cache` from `react` and wrap the database fetching function. This ensures that if the function is called multiple times during one render pass, the database is only queried once.

## Checklist

- [ ] Used `cache: 'no-store'` for data that must be fresh on every request
- [ ] Used `next: { revalidate: X }` for data that changes infrequently
- [ ] Used `revalidateTag` or `revalidatePath` in Server Actions after mutations
- [ ] Wrapped DB/ORM calls in React's `cache()` to prevent redundant queries

## References
- [Next.js Caching Documentation](https://nextjs.org/docs/app/building-your-application/caching)


## Commands & Suggestions

### Practical Suggestions
- **On-Demand Revalidation is Better:** Time-based revalidation (`revalidate: 3600`) is easy, but users might see stale data for an hour. Instead, use On-Demand Revalidation (`revalidateTag` or `revalidatePath`). When your database is updated (e.g., via a Server Action or webhook), call `revalidatePath('/products')` to instantly flush the cache for that specific page.
- **Use the Next.js Cache Inspector:** Enable logging for the fetch cache in your `next.config.js` to debug exactly what is hitting the cache and what is hitting your database in development.
```javascript
// next.config.js
module.exports = {
  logging: { fetches: { fullUrl: true } }
}
```

