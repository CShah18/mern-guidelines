# Next.js Data Fetching

> Fetching and mutating data in the App Router using Server Components, `fetch`, and Server Actions.

## Fetching Data (Server Components)

Because Server Components run on the server, you can use `async/await` directly and even connect to your database without creating an API endpoint.

### 1. Using the extended `fetch` API

Next.js extends the native `fetch` API to automatically cache and deduplicate requests.

```tsx
// app/users/page.tsx
export default async function UsersPage() {
  // This fetch is cached by default!
  const res = await fetch('https://api.example.com/users');
  
  if (!res.ok) throw new Error('Failed to fetch data');
  
  const users = await res.json();

  return (
    <ul>
      {users.map(user => <li key={user.id}>{user.name}</li>)}
    </ul>
  );
}
```

### 2. Fetching directly from a Database (ORMs)

If you aren't using `fetch` (e.g., using Prisma, Mongoose, or raw SQL), you can call it directly.

```tsx
// app/products/page.tsx
import prisma from '@/lib/prisma'; // Your database client

export default async function ProductsPage() {
  // Direct DB call in a React component! (Only works in Server Components)
  const products = await prisma.product.findMany();

  return (
    <div>
      {products.map(p => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
```

## Parallel Data Fetching

Don't cause waterfalls (fetching A, waiting, then fetching B). Fetch in parallel!

```tsx
// ❌ Bad: Waterfall
const user = await getUser(id);       // Takes 1s
const posts = await getPosts(id);     // Takes 1s (Total: 2s)

// ✅ Good: Parallel execution
const userPromise = getUser(id);
const postsPromise = getPosts(id);

// Wait for both to finish (Total: 1s)
const [user, posts] = await Promise.all([userPromise, postsPromise]);
```

## Suspense for Streaming

For slow queries, don't block the whole page. Stream components in as they finish loading.

```tsx
import { Suspense } from 'react';
import { UserProfile, UserPosts } from './components';

export default function Page({ params }) {
  return (
    <div>
      <h1>Dashboard</h1>
      
      {/* Show skeleton until UserProfile finishes fetching */}
      <Suspense fallback={<ProfileSkeleton />}>
        <UserProfile id={params.id} />
      </Suspense>

      {/* Show skeleton until UserPosts finishes fetching */}
      <Suspense fallback={<PostsSkeleton />}>
        <UserPosts id={params.id} />
      </Suspense>
    </div>
  );
}
```

## Data Mutations (Server Actions)

Server Actions allow you to mutate data directly from a React component without writing API endpoints.

```tsx
// app/actions.ts (Create a separate file for actions)
"use server"; // Marks all exports as Server Actions

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function createPost(formData: FormData) {
  const title = formData.get('title') as string;
  const content = formData.get('content') as string;

  // Mutate data
  await prisma.post.create({ data: { title, content } });

  // Clear cache so the page updates
  revalidatePath('/posts');
}
```

```tsx
// app/posts/new/page.tsx
import { createPost } from '@/app/actions';

export default function NewPostPage() {
  return (
    // Pass the Server Action directly to the form action!
    <form action={createPost}>
      <input name="title" required />
      <textarea name="content" required />
      <button type="submit">Create</button>
    </form>
  );
}
```

## Interview Questions

1. **How does data fetching in the App Router differ from `getServerSideProps`?** — `getServerSideProps` fetched all data at the top-level route before sending any HTML, blocking the entire page render. In the App Router, any component can fetch its own data, and you can use `<Suspense>` to stream parts of the UI independently as data arrives.

2. **What are Server Actions?** — Asynchronous functions executed on the server that can be called directly from Client or Server Components. They eliminate the need to manually build API routes for form submissions or simple mutations.

3. **What is request deduplication in Next.js?** — If you call `fetch(url)` multiple times with the same URL and options in a single rendering pass (e.g., across 5 different components), Next.js automatically intercepts them and only makes 1 actual network request.

## Checklist

- [ ] Used Server Components for data fetching (avoided `useEffect` client-side fetches)
- [ ] Used `Promise.all` for parallel queries to prevent waterfalls
- [ ] Wrapped slow-fetching components in `<Suspense>` boundaries
- [ ] Used Server Actions for data mutations instead of API Routes (where applicable)

## References
- [Next.js Data Fetching](https://nextjs.org/docs/app/building-your-application/data-fetching)
- [Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)


## Commands & Suggestions

### Practical Suggestions
- **Server Actions for Mutations:** Always use Server Actions for forms (creating, updating, deleting data). They work even before client JavaScript has loaded and integrate perfectly with `revalidatePath`.
- **Avoid Waterfall Fetching:** If a page needs a User and their Posts, don't await them sequentially. Use `Promise.all` to fetch them in parallel and reduce loading time by half.
```typescript
// Good Parallel Fetching
const [user, posts] = await Promise.all([
  fetchUser(userId),
  fetchPosts(userId)
]);
```

