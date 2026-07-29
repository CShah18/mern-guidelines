# Why React

> React is a JavaScript library for building user interfaces through composable components, maintained by Meta.

## Purpose

React provides a declarative, component-based approach to building user interfaces. It manages the complexity of updating the DOM efficiently and enables developers to build complex UIs from small, isolated pieces of code.

## Why It Exists

### The Problem Before React (2013)

Before React, frontend development suffered from:

1. **DOM manipulation spaghetti**: jQuery and vanilla JS required manual DOM updates that became unmanageable at scale
2. **State synchronization**: Keeping the UI in sync with application state was error-prone
3. **Two-way data binding chaos**: Frameworks like Angular 1.x and Backbone created unpredictable update cycles
4. **No component model**: HTML/CSS/JS had no built-in way to create reusable, encapsulated UI components

### What React Introduced

- **Virtual DOM**: Efficiently computes minimal DOM updates
- **One-way data flow**: Data flows down, events flow up — predictable
- **Component model**: Encapsulated, reusable UI building blocks
- **Declarative rendering**: Describe WHAT the UI should look like, not HOW to update it

## Problems It Solves

| Problem | How React Solves It |
|---------|-------------------|
| Manual DOM manipulation | Virtual DOM handles updates automatically |
| State-UI synchronization | Declarative rendering re-renders on state change |
| Code reusability | Component model with props and composition |
| Complex UI state | Hooks (useState, useReducer) + external state managers |
| Performance | Reconciliation algorithm, memoization, concurrent features |
| Developer experience | JSX, Fast Refresh, rich DevTools |

## How It Works

```mermaid
flowchart LR
    A[State Change] --> B[Re-render Component]
    B --> C[Create New Virtual DOM]
    C --> D[Diff with Previous Virtual DOM]
    D --> E[Compute Minimal Changes]
    E --> F[Apply to Real DOM]
```

### Core Concepts

```jsx
// Component — A reusable piece of UI
function UserCard({ name, email, avatar }) {
  const [isFollowing, setIsFollowing] = useState(false);

  return (
    <div className="user-card">
      <img src={avatar} alt={name} />
      <h3>{name}</h3>
      <p>{email}</p>
      <button onClick={() => setIsFollowing(!isFollowing)}>
        {isFollowing ? 'Unfollow' : 'Follow'}
      </button>
    </div>
  );
}

// Composition — Building complex UIs from simple components
function UserList({ users }) {
  return (
    <div>
      {users.map((user) => (
        <UserCard key={user.id} {...user} />
      ))}
    </div>
  );
}
```

## When to Use React

- ✅ Single-page applications (SPAs)
- ✅ Complex, interactive UIs (dashboards, admin panels, social apps)
- ✅ Projects requiring rich component ecosystems
- ✅ Teams with JavaScript/TypeScript expertise
- ✅ Applications needing mobile counterparts (React Native)
- ✅ Projects where SEO is handled by Next.js or similar

## When NOT to Use React

- ❌ Simple static websites (use HTML/CSS or a static site generator)
- ❌ Content-heavy sites with minimal interactivity (consider Astro)
- ❌ Tiny widgets on existing pages (might be overkill)
- ❌ Teams that prefer HTML-first approaches (consider Svelte, HTMX)
- ❌ Performance-critical applications with minimal UI complexity (vanilla JS)

## Alternatives & Trade-offs

| Framework | Strength | Weakness vs React |
|-----------|----------|------------------|
| Vue.js | Gentler learning curve, official router/state | Smaller ecosystem, fewer enterprise jobs |
| Svelte | No virtual DOM, smaller bundles, less boilerplate | Smaller ecosystem, fewer libraries |
| Angular | Full framework, opinionated, enterprise-ready | Steeper learning curve, more boilerplate |
| Solid.js | Fine-grained reactivity, no virtual DOM, fastest | Tiny ecosystem, niche |
| HTMX | Server-driven, minimal JS | Not suited for complex client-side state |
| Astro | Content-first, islands architecture | Not a full SPA framework |

### React's Key Trade-offs

| Advantage | Cost |
|-----------|------|
| Massive ecosystem | Decision fatigue (routing? state? styling?) |
| Flexibility | Need to assemble your own "framework" |
| JSX expressiveness | Mixing concerns (HTML in JS) |
| Virtual DOM simplicity | Overhead vs fine-grained reactivity |
| One-way data flow | More boilerplate for complex state |

## Production Examples

### Companies Using React

| Company | Use Case |
|---------|----------|
| Meta (Facebook, Instagram) | Core product, creator of React |
| Netflix | TV UI, signup flow |
| Airbnb | Main web application |
| Uber | Driver/rider dashboards |
| Discord | Chat application |
| Notion | Collaborative workspace |
| Shopify | Admin dashboard |
| Twitter/X | Web application |

## Architecture

```mermaid
graph TB
    subgraph "React Application Architecture"
        A[App] --> B[Router]
        B --> C[Layout]
        C --> D[Pages]
        D --> E[Feature Components]
        E --> F[UI Components]

        D --> G[Hooks]
        G --> H[State Management]
        G --> I[API Layer]

        H --> J[Context / Zustand / Redux]
        I --> K[React Query / SWR]
        K --> L[REST / GraphQL API]
    end
```

## Performance Considerations

### React's Performance Model

1. **Re-renders are normal** — React is designed to re-render efficiently
2. **Memoize strategically** — Don't wrap everything in `React.memo()`
3. **Avoid premature optimization** — Profile first, optimize second

### Key Optimization Tools

```jsx
// React.memo — Skip re-render if props haven't changed
const UserCard = React.memo(({ name, email }) => (
  <div>{name} — {email}</div>
));

// useMemo — Cache expensive computations
const sortedUsers = useMemo(
  () => users.sort((a, b) => a.name.localeCompare(b.name)),
  [users]
);

// useCallback — Stable function references
const handleClick = useCallback(() => {
  setCount((prev) => prev + 1);
}, []);

// Lazy loading — Code-split components
const Dashboard = lazy(() => import('./Dashboard'));
```

### Performance Checklist

- [ ] Use React DevTools Profiler to identify bottlenecks
- [ ] Avoid inline object/array creation in JSX props
- [ ] Use `key` prop correctly (never use array index for dynamic lists)
- [ ] Code-split routes with `React.lazy()`
- [ ] Use `useMemo`/`useCallback` only when profiling shows need

## Security Considerations

- React **auto-escapes** JSX expressions (prevents XSS by default)
- **Never** use `dangerouslySetInnerHTML` with user input
- Sanitize URLs before passing to `href` or `src`
- Validate and sanitize data on the server, not just in React
- Use Content Security Policy (CSP) headers

```jsx
// ❌ XSS Vulnerability
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// ✅ Safe
<div>{userInput}</div>

// ✅ If HTML rendering is needed, use a sanitizer
import DOMPurify from 'dompurify';
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userInput) }} />
```

## Debugging Tips

- **Component not rendering?** Check if parent is rendering, check conditional logic, check `key` prop changes
- **Infinite re-renders?** Check `useEffect` dependencies — missing dependency or object/array in deps
- **State not updating?** State updates are asynchronous and batched. Use functional updates: `setState(prev => prev + 1)`
- **Props not passing?** Check component hierarchy, check spelling, check TypeScript types

## FAQ

### Is React a framework or a library?

React is a **library** for building UIs. It handles rendering but doesn't include routing, state management, or data fetching. Next.js is a React **framework** that includes these.

### Is the Virtual DOM faster than the real DOM?

No. The Virtual DOM adds overhead. Its value is **developer experience** — you write declarative code and React figures out the minimal DOM updates. Direct DOM manipulation can be faster but is harder to maintain.

### Should I learn React or Next.js?

Learn **React first**. Next.js is built on React. Understanding React's core concepts (components, hooks, state) is prerequisite knowledge.

### Is React dying? What about Svelte/Solid/etc?

No. React has the largest ecosystem, most jobs, most libraries, and active development (React 19, Server Components). Alternatives are good but niche.

### Class components or function components?

**Function components with Hooks.** Class components are legacy. All new React code should use function components.

## Interview Questions

1. **What is the Virtual DOM and how does it work?**
   - The Virtual DOM is a lightweight JavaScript representation of the real DOM. When state changes, React creates a new Virtual DOM, diffs it against the previous one (reconciliation), and applies only the minimal changes to the real DOM.

2. **Explain one-way data flow in React.**
   - Data flows from parent to child via props. Children communicate with parents via callback functions passed as props. This makes data flow predictable and debugging easier.

3. **What are the rules of React Hooks?**
   - Only call hooks at the top level (not inside loops, conditions, or nested functions). Only call hooks from React function components or custom hooks.

4. **When would you use `useCallback` vs `useMemo`?**
   - `useCallback` memoizes a function reference (to prevent re-renders of children that depend on that function). `useMemo` memoizes a computed value (to avoid expensive recalculations).

5. **How does React handle security against XSS attacks?**
   - React auto-escapes all values embedded in JSX before rendering to the DOM, preventing injection attacks. The exception is `dangerouslySetInnerHTML`, which bypasses this protection.

6. **What is React's reconciliation algorithm?**
   - React compares the new Virtual DOM tree with the previous one, identifying differences. It uses heuristics: elements of different types produce different trees, and `key` props help identify which items in a list have changed.

## Checklist

- [ ] Understand component lifecycle (mount, update, unmount)
- [ ] Can build apps with function components and Hooks
- [ ] Know when to use `useState` vs `useReducer`
- [ ] Understand `useEffect` cleanup and dependency arrays
- [ ] Can implement code splitting with `React.lazy` and `Suspense`
- [ ] Know how to use React DevTools Profiler
- [ ] Understand the rules of Hooks
- [ ] Can implement error boundaries
- [ ] Know the difference between controlled and uncontrolled components
- [ ] Understand React's rendering behavior and optimization strategies

## References

- [React Documentation](https://react.dev/)
- [React GitHub](https://github.com/facebook/react)
- [React Blog](https://react.dev/blog)
- [Bulletproof React](https://github.com/alan2207/bulletproof-react)
