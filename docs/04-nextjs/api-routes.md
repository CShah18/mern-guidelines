# Next.js API Routes (Route Handlers)

> Building backend endpoints in Next.js using the App Router.

## Route Handlers (`route.ts`)

In the App Router, API endpoints are defined in `route.ts` or `route.js` files. They replace the `pages/api` directory from the Pages router.

You cannot have a `route.ts` and a `page.tsx` in the exact same folder segment, as they would conflict on the same URL path. Usually, Route Handlers are placed inside an `app/api/` folder.

## Basic Example

```typescript
// app/api/users/route.ts
import { NextResponse } from 'next/server';

// Handle GET request to /api/users
export async function GET() {
  const users = [
    { id: 1, name: 'John Doe' },
    { id: 2, name: 'Jane Doe' },
  ];
  
  return NextResponse.json(users);
}
```

## Handling POST, PUT, DELETE

```typescript
// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    // Parse the JSON body
    const body = await request.json();
    const { name, email } = body;
    
    // Validate (ideally with Zod)
    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' }, 
        { status: 400 }
      );
    }
    
    // Database operation
    const user = await prisma.user.create({
      data: { name, email }
    });
    
    return NextResponse.json(user, { status: 201 });
    
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' }, 
      { status: 500 }
    );
  }
}
```

## Dynamic Segments (URL Parameters)

```typescript
// app/api/users/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// The second parameter context contains the params object
export async function GET(
  request: NextRequest, 
  { params }: { params: { id: string } }
) {
  const userId = params.id;
  
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });
  
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }
  
  return NextResponse.json(user);
}
```

## Reading Query Parameters, Headers, and Cookies

```typescript
// app/api/search/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  // 1. Query Parameters
  // e.g., /api/search?q=hello
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q');
  
  // 2. Headers
  const authHeader = request.headers.get('authorization');
  
  // 3. Cookies (using next/headers utility)
  const cookieStore = cookies();
  const sessionToken = cookieStore.get('session-token');
  
  return NextResponse.json({ query, hasAuth: !!authHeader });
}
```

## Static vs Dynamic Route Handlers

Just like pages, `GET` Route Handlers are cached (static) by default if they don't use dynamic functions.

```typescript
// This is cached forever at build time!
export async function GET() {
  const data = await fetch('https://api.example.com/data');
  return NextResponse.json(await data.json());
}
```

To opt out of caching and make the route dynamic (run on every request):

```typescript
// 1. Use the dynamic segment config
export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await fetch('https://api.example.com/data');
  return NextResponse.json(await data.json());
}

// OR

// 2. Use the NextRequest object (Next.js infers it must be dynamic)
export async function GET(request: NextRequest) {
  const data = await fetch('https://api.example.com/data');
  return NextResponse.json(await data.json());
}
```

*Note: `POST`, `PUT`, `DELETE`, and `PATCH` methods are always dynamic.*

## Interview Questions

1. **When should you use a Route Handler instead of a Server Action?** — Use Route Handlers when you need to expose a public API to external clients (e.g., a mobile app, webhooks, or third-party services). Use Server Actions when you are mutating data exclusively from your own Next.js frontend components.

2. **Why does my `GET` API route return the same data even after the database updates?** — Because Next.js caches `GET` Route Handlers statically by default if they don't depend on the request object. You must either export `const dynamic = 'force-dynamic'` or use the `request` parameter to opt out of caching.

## Checklist

- [ ] Used `route.ts` for backend endpoints (App Router convention)
- [ ] Returned `NextResponse.json()` with appropriate HTTP status codes
- [ ] Opted out of caching for `GET` routes that return real-time database data
- [ ] Validated incoming JSON body data for `POST`/`PUT` requests

## References
- [Next.js Route Handlers](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)


## Commands & Suggestions

### Practical Suggestions
- **Use Route Handlers for Webhooks:** Route Handlers (`app/api/route.ts`) are perfect for listening to external webhooks (like Stripe or Clerk). Remember to verify the webhook signatures!
- **Edge Runtime:** If your API route only does lightweight work (like proxying a request or returning a quick JSON calculation), export `const runtime = 'edge'`. This deploys the function globally to edge networks, making it insanely fast, but you won't have access to all Node.js APIs.

