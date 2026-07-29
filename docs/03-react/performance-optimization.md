# React Performance Optimization

> Techniques to prevent unnecessary re-renders and keep React applications fast.

## 1. When Does React Re-Render?

React re-renders a component when:
1. Its state changes (`useState`, `useReducer`)
2. Its parent re-renders
3. A Context value it consumes changes

React **does not** re-render because props changed. It re-renders because the parent re-rendered to pass those new props!

## 2. React.memo

Prevents a component from re-rendering if its props have not changed.

```tsx
// ❌ Re-renders every time the parent re-renders, even if title/subtitle are the same
function Header({ title, subtitle }) {
  return <header><h1>{title}</h1><h2>{subtitle}</h2></header>;
}

// ✅ Only re-renders if title or subtitle change (referential equality check)
const MemoizedHeader = React.memo(Header);
```

**⚠️ Gotcha with `memo`**: If you pass objects, arrays, or functions as props, `memo` will fail unless you also use `useMemo` or `useCallback` in the parent, because inline objects/functions are new references on every render.

## 3. useMemo and useCallback

Use these to preserve object/function references across renders, usually to pass to `memo`ized child components.

```tsx
function ParentComponent() {
  const [count, setCount] = useState(0);

  // ❌ Created fresh every render. Breaks child's React.memo
  const user = { name: 'John' };
  const handleClick = () => console.log('Clicked');

  // ✅ Persists across renders unless dependencies change
  const memoizedUser = useMemo(() => ({ name: 'John' }), []);
  const memoizedClick = useCallback(() => console.log('Clicked'), []);

  return (
    <div>
      <button onClick={() => setCount(c => c + 1)}>Count: {count}</button>
      <ExpensiveChild user={memoizedUser} onClick={memoizedClick} />
    </div>
  );
}

const ExpensiveChild = React.memo(function Child({ user, onClick }) {
  // Heavy rendering logic...
});
```

## 4. Key Optimization for Lists

Always use unique, stable keys for lists.

```tsx
// ❌ Causes React to destroy and recreate DOM nodes on re-order
{items.map((item, index) => <Item key={index} data={item} />)}

// ✅ React efficiently moves DOM nodes
{items.map(item => <Item key={item.id} data={item} />)}
```

## 5. Pushing State Down

If only one small part of a UI changes frequently, extract it into its own component.

```tsx
// ❌ Typing in the input re-renders the expensive table
function Page() {
  const [text, setText] = useState('');
  return (
    <div>
      <input value={text} onChange={e => setText(e.target.value)} />
      <ExpensiveTable />
    </div>
  );
}

// ✅ Extract input state to a separate component. Table no longer re-renders.
function SearchInput() {
  const [text, setText] = useState('');
  return <input value={text} onChange={e => setText(e.target.value)} />;
}

function Page() {
  return (
    <div>
      <SearchInput />
      <ExpensiveTable />
    </div>
  );
}
```

## 6. Code Splitting (React.lazy)

Don't load code the user doesn't need yet.

```tsx
import { lazy, Suspense } from 'react';

// Only downloaded when rendered
const HeavyChart = lazy(() => import('./HeavyChart'));

function Dashboard() {
  const [showChart, setShowChart] = useState(false);

  return (
    <div>
      <button onClick={() => setShowChart(true)}>Load Chart</button>
      {showChart && (
        <Suspense fallback={<Spinner />}>
          <HeavyChart />
        </Suspense>
      )}
    </div>
  );
}
```

## Interview Questions

1. **Why shouldn't you wrap every component in React.memo?** — `React.memo` runs a shallow comparison of props, which itself costs CPU time. If a component is cheap to render, or if it receives new object/function references every render anyway, `memo` makes performance *worse*.

2. **What does `useCallback` actually do?** — It caches the *reference* to a function between renders. It does NOT speed up the execution of the function itself. Its primary use is preventing unnecessary re-renders of child components that receive the function as a prop.

3. **How does moving state down improve performance?** — React re-renders from the state-changed component downwards. By moving frequently changing state (like form inputs or animations) into small, isolated child components, you prevent the larger parent and sibling components from re-rendering.

## Checklist

- [ ] Used `React.lazy` for route-level code splitting
- [ ] Moved rapidly changing state down the component tree
- [ ] Used `React.memo` for heavy, pure components
- [ ] Used `useMemo`/`useCallback` when passing props to `memo`ized components
- [ ] Avoided using array indexes as `key` props

## References
- [React Docs: Optimizing Performance](https://react.dev/learn/render-and-commit)
- [Before You memo()](https://overreacted.io/before-you-memo/)
