# React Hooks Deep Dive

> Mastering React hooks: useState, useEffect, useRef, useMemo, useCallback, and custom hooks.

## useState

```tsx
// Simple state
const [count, setCount] = useState(0);

// Lazy initialization (runs once, for expensive computations)
const [data, setData] = useState(() => computeExpensiveValue());

// ✅ Functional update (when new state depends on previous)
setCount(prev => prev + 1);
```

## useEffect

```tsx
// Run on every render
useEffect(() => { document.title = `Count: ${count}`; });

// Run once on mount
useEffect(() => { fetchData(); }, []);

// Run when dependency changes
useEffect(() => { fetchUser(userId); }, [userId]);

// Cleanup (subscriptions, timers, event listeners)
useEffect(() => {
  const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}, []);
```

## useRef

```tsx
// DOM reference
const inputRef = useRef<HTMLInputElement>(null);
const focusInput = () => inputRef.current?.focus();

// Mutable value that doesn't trigger re-render
const renderCount = useRef(0);
useEffect(() => { renderCount.current++; });

// Previous value
function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T>();
  useEffect(() => { ref.current = value; });
  return ref.current;
}
```

## useMemo & useCallback

```tsx
// useMemo — cache expensive computation
const sortedUsers = useMemo(
  () => users.sort((a, b) => a.name.localeCompare(b.name)),
  [users]
);

// useCallback — cache function reference
const handleSubmit = useCallback(async (data: FormData) => {
  await api.submitForm(data);
}, []);

// ❌ Don't memoize everything — only when profiling shows need
const value = useMemo(() => a + b, [a, b]); // Overkill for simple math
```

## useReducer

```tsx
type State = { count: number; step: number };
type Action =
  | { type: 'increment' }
  | { type: 'decrement' }
  | { type: 'setStep'; payload: number }
  | { type: 'reset' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'increment': return { ...state, count: state.count + state.step };
    case 'decrement': return { ...state, count: state.count - state.step };
    case 'setStep': return { ...state, step: action.payload };
    case 'reset': return { count: 0, step: 1 };
  }
}

const [state, dispatch] = useReducer(reducer, { count: 0, step: 1 });
dispatch({ type: 'increment' });
dispatch({ type: 'setStep', payload: 5 });
```

## Custom Hooks

```tsx
// useLocalStorage
function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}

// useDebounce
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

// useFetch
function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(url)
      .then(res => res.json())
      .then(data => { if (!cancelled) { setData(data); setLoading(false); } })
      .catch(err => { if (!cancelled) { setError(err); setLoading(false); } });

    return () => { cancelled = true; };
  }, [url]);

  return { data, loading, error };
}
```

## Rules of Hooks

1. Only call hooks at the top level (no conditions, loops, or nested functions)
2. Only call hooks from React function components or custom hooks
3. Custom hooks must start with `use`

## Interview Questions

1. **What is the difference between useEffect and useLayoutEffect?** — `useEffect` runs asynchronously after paint. `useLayoutEffect` runs synchronously after DOM mutations but before paint. Use `useLayoutEffect` only for DOM measurements that must be accurate before the user sees the update.

2. **When should you use useReducer over useState?** — When state logic is complex (multiple related values, complex transitions), when next state depends on previous, or when you need predictable state transitions. It also makes state changes easier to test.

3. **What are the rules of hooks and why do they exist?** — Hooks must be called at the top level and only from React functions. This is because React relies on the order of hook calls to associate state with the correct hook. Conditional calls would break this association.

4. **How do custom hooks enable code reuse?** — Custom hooks extract reusable stateful logic. Unlike components (which render UI), hooks share logic without dictating UI structure. Example: `useAuth()` can be used in any component.

## Checklist

- [ ] Using functional updates for state that depends on previous value
- [ ] Cleanup functions in useEffect for subscriptions/timers
- [ ] Dependency arrays are complete and correct
- [ ] Custom hooks extracted for reusable logic
- [ ] useMemo/useCallback used only after profiling shows need
- [ ] No hooks called conditionally

## References

- [React Hooks API](https://react.dev/reference/react/hooks)
