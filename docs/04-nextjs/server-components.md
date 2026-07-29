# React Server Components (RSC)

> The default rendering paradigm in the Next.js App Router.

## What are Server Components?

In traditional React (Client Components), all components are sent to the browser as JavaScript, which the browser executes to generate HTML. 

**Server Components never leave the server.** They render into a special serialized format on the server, and only the resulting HTML/UI is sent to the browser. Zero JavaScript is added to your client bundle.

## Server Components vs Client Components

| Feature | Server Components (Default) | Client Components (`"use client"`) |
|---------|-----------------------------|------------------------------------|
| Where it renders | Server only | Server (SSR) *and* Client |
| `console.log` | Appears in server terminal | Appears in browser console |
| State (`useState`) | ❌ No | ✅ Yes |
| Lifecycle (`useEffect`) | ❌ No | ✅ Yes |
| Browser APIs (window) | ❌ No | ✅ Yes |
| Async/Await | ✅ Yes | ❌ No (use `use()` in React 19) |
| Database access | ✅ Yes (Directly!) | ❌ No (Requires API) |
| Bundle size impact | 0kb | Adds to client JS bundle |

## The `"use client"` Directive

By default, all components in `app/` are Server Components. To make a component a Client Component, add `"use client"` at the very top of the file.

```tsx
// app/Counter.tsx
"use client"; // Must be at the very top!

import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0); // Works because it's a Client Component
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>;
}
```

## The Interleaved Component Tree (The RSC Boundary)

You can pass Server Components as `children` to Client Components. This is crucial for performance!

```tsx
// app/page.tsx (Server Component)
import ClientLayout from './ClientLayout';
import HeavyServerData from './HeavyServerData';

export default function Page() {
  return (
    // We pass a Server Component inside a Client Component
    <ClientLayout>
      <HeavyServerData /> 
    </ClientLayout>
  );
}
```

```tsx
// app/ClientLayout.tsx (Client Component)
"use client";
import { useState } from 'react';

// Notice it takes `children`. It doesn't import HeavyServerData!
export default function ClientLayout({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div>
      <button onClick={() => setIsOpen(!isOpen)}>Toggle</button>
      {isOpen && children}
    </div>
  );
}
```

**⚠️ Important Rule**: You cannot *import* a Server Component directly into a Client Component file. You must pass it as a prop (usually `children`).

## When to use which?

### Use Server Components for:
- Fetching data
- Accessing backend resources (databases, files)
- Keeping sensitive information on the server (access tokens, API keys)
- Keeping large dependencies on the server (e.g., heavy markdown parsers)

### Use Client Components for:
- Interactivity and event listeners (`onClick()`, `onChange()`)
- State and lifecycle effects (`useState()`, `useEffect()`)
- Using browser-only APIs (`window`, `localStorage`)
- Custom hooks that depend on state/effects

## Interview Questions

1. **What is the difference between SSR and Server Components?** — SSR is a technique where Client Components are pre-rendered into HTML on the server for the initial page load, but they still send all their JavaScript to the browser to "hydrate". Server Components are *never* sent as JavaScript to the browser; they stay on the server entirely.

2. **Why can't you use `useState` in a Server Component?** — Because Server Components run exactly once on the server to generate UI. They do not exist in the browser, so they cannot respond to user interactions or maintain state over time.

3. **What happens if you import a Server Component into a Client Component?** — It becomes a Client Component! The `"use client"` boundary cascades downwards. All imported dependencies become part of the client bundle. (This is why you must pass Server Components as `children` instead).

## References
- [Next.js: Rendering](https://nextjs.org/docs/app/building-your-application/rendering)
- [React: Server Components](https://react.dev/reference/rsc/server-components)
