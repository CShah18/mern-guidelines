# React State Management

> Choosing and implementing state management solutions for React applications.

## Decision Tree

```mermaid
flowchart TD
    A[State Needed] --> B{Scope?}
    B -->|Component only| C[useState / useReducer]
    B -->|Few components| D[Lift state up + props]
    B -->|Feature-wide| E{Complexity?}
    E -->|Simple| F[Context + useReducer]
    E -->|Complex| G[Zustand]
    B -->|Server data| H[React Query / SWR]
    B -->|Global + complex| I[Redux Toolkit / Zustand]
```

## Local State — useState / useReducer

Use for component-level state. Most state should live here.

## Context API

```tsx
// Good for: Theme, auth, locale — infrequently changing global state
interface ThemeContextType {
  theme: 'light' | 'dark';
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const toggle = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be within ThemeProvider');
  return ctx;
}
```

**⚠️ Context Limitation**: ALL consumers re-render when the context value changes. Don't use Context for frequently changing state.

## Zustand (Recommended)

```tsx
import { create } from 'zustand';

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  total: () => number;
}

const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  addItem: (item) => set(state => ({ items: [...state.items, item] })),
  removeItem: (id) => set(state => ({ items: state.items.filter(i => i.id !== id) })),
  clearCart: () => set({ items: [] }),
  total: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
}));

// Usage — only subscribes to what it reads
function CartCount() {
  const count = useCartStore(state => state.items.length);
  return <span>{count}</span>;
}
```

## React Query (Server State)

```tsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

function UserList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.getUsers(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  return <ul>{data?.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}

function CreateUser() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (data: CreateUserDTO) => api.createUser(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });

  return <form onSubmit={data => mutation.mutate(data)}>...</form>;
}
```

## Comparison

| Solution | Best For | Bundle Size | Learning Curve |
|----------|----------|-------------|---------------|
| useState | Component state | 0 | Low |
| Context | Theme, auth, locale | 0 | Low |
| Zustand | Global client state | ~1KB | Low |
| Redux Toolkit | Large apps, middleware | ~11KB | Medium |
| React Query | Server/async state | ~12KB | Medium |
| Jotai | Atomic state | ~3KB | Low |

## Interview Questions

1. **When would you use Context vs Zustand?** — Context for infrequently changing global values (theme, locale, auth). Zustand for frequently changing state (cart, filters, UI state) because it avoids unnecessary re-renders.

2. **What is server state vs client state?** — Server state: data from APIs (users, products). Client state: UI state (modals, forms, filters). React Query manages server state; Zustand/Redux manages client state.

3. **What is the React Query staleTime?** — The duration data is considered fresh. During this time, navigating back to a component uses cached data without refetching. After staleTime, data is refetched in the background.

## Checklist

- [ ] State categorized: local vs shared vs server
- [ ] Local state stays local (useState)
- [ ] Server state managed with React Query
- [ ] Global client state managed with Zustand or Context
- [ ] Context not used for frequently changing state

## References

- [Zustand](https://github.com/pmndrs/zustand)
- [TanStack Query](https://tanstack.com/query)


## Commands & Suggestions

### Installation
For Server State (Caching API calls):
```bash
npm install @tanstack/react-query
npm install -D @tanstack/eslint-plugin-query
```

For Client State (Global UI state):
```bash
npm install zustand
```

### Practical Suggestions
- **Don't put everything in Zustand/Redux:** If a state only belongs to a specific form or component, keep it local with `useState`. Only lift state to Zustand if it needs to be accessed by completely unrelated components (e.g., a shopping cart or user auth status).
- **React Query DevTools:** Always install and enable `@tanstack/react-query-devtools` during development. It lets you visually inspect what data is currently cached and forcefully invalidate queries to test your UI.

