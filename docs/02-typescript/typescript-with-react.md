# TypeScript with React

> Typing React components, hooks, events, and context for type-safe UI development.

## Component Types

```typescript
// Function component with props
interface ButtonProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  onClick: () => void;
  children?: React.ReactNode;
}

function Button({ label, variant = 'primary', disabled, onClick, children }: ButtonProps) {
  return (
    <button className={`btn btn-${variant}`} disabled={disabled} onClick={onClick}>
      {children ?? label}
    </button>
  );
}

// Component with generic props
interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  keyExtractor: (item: T) => string;
}

function List<T>({ items, renderItem, keyExtractor }: ListProps<T>) {
  return <ul>{items.map(item => <li key={keyExtractor(item)}>{renderItem(item)}</li>)}</ul>;
}

// Usage
<List<User>
  items={users}
  renderItem={(user) => <span>{user.name}</span>}
  keyExtractor={(user) => user.id}
/>
```

## Hook Types

```typescript
// useState
const [user, setUser] = useState<User | null>(null);
const [count, setCount] = useState(0); // number inferred

// useRef
const inputRef = useRef<HTMLInputElement>(null);
const intervalRef = useRef<ReturnType<typeof setInterval>>();

// useReducer
type Action =
  | { type: 'increment' }
  | { type: 'decrement' }
  | { type: 'set'; payload: number };

function reducer(state: number, action: Action): number {
  switch (action.type) {
    case 'increment': return state + 1;
    case 'decrement': return state - 1;
    case 'set': return action.payload;
  }
}

const [count, dispatch] = useReducer(reducer, 0);
```

## Event Types

```typescript
// Common event handlers
function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
  console.log(e.target.value);
}

function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
}

function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
  console.log(e.clientX, e.clientY);
}

function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
  if (e.key === 'Enter') submit();
}
```

## Context Types

```typescript
interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
```

## Common Patterns

```typescript
// Props with children
interface LayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
}

// Component extending HTML elements
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

function Input({ label, error, ...inputProps }: InputProps) {
  return (
    <div>
      <label>{label}</label>
      <input {...inputProps} />
      {error && <span className="error">{error}</span>}
    </div>
  );
}

// Polymorphic component (as prop)
type BoxProps<T extends React.ElementType = 'div'> = {
  as?: T;
  children: React.ReactNode;
} & React.ComponentPropsWithoutRef<T>;

function Box<T extends React.ElementType = 'div'>({ as, ...props }: BoxProps<T>) {
  const Component = as || 'div';
  return <Component {...props} />;
}
```

## Checklist

- [ ] All component props typed with interfaces
- [ ] No `any` types in React components
- [ ] Event handlers properly typed
- [ ] Context values typed with undefined check in custom hook
- [ ] Generic components used for reusable patterns
- [ ] HTML attributes extended for wrapper components

## References

- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)
