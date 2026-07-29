# React Fundamentals

> Core concepts for building React applications: components, JSX, props, state, and rendering.

## Components

```tsx
// Function component (the only way in modern React)
interface UserCardProps {
  name: string;
  email: string;
  avatar?: string;
  onFollow: (name: string) => void;
}

function UserCard({ name, email, avatar, onFollow }: UserCardProps) {
  return (
    <div className="user-card">
      {avatar && <img src={avatar} alt={name} />}
      <h3>{name}</h3>
      <p>{email}</p>
      <button onClick={() => onFollow(name)}>Follow</button>
    </div>
  );
}
```

## JSX Rules

```tsx
// 1. Return a single root element (use Fragment for no DOM node)
function App() {
  return (
    <>
      <Header />
      <Main />
      <Footer />
    </>
  );
}

// 2. Close all tags
<img src="photo.jpg" alt="Photo" />
<br />

// 3. camelCase for HTML attributes
<div className="container" onClick={handleClick} htmlFor="email" />

// 4. JavaScript expressions in {}
<h1>{user.name}</h1>
<p>{isLoggedIn ? 'Welcome back!' : 'Please log in'}</p>
<ul>{items.map(item => <li key={item.id}>{item.name}</li>)}</ul>

// 5. Conditional rendering
{isLoading && <Spinner />}
{error ? <Error message={error} /> : <Content data={data} />}
{user && <UserProfile user={user} />}
```

## State

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+</button>
      <button onClick={() => setCount(prev => prev - 1)}>-</button>
      {/* ✅ Use functional update when new state depends on old state */}
    </div>
  );
}

// Complex state with objects
function Form() {
  const [form, setForm] = useState({ name: '', email: '', age: 0 });

  const updateField = (field: string, value: string | number) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  return (
    <input
      value={form.name}
      onChange={(e) => updateField('name', e.target.value)}
    />
  );
}
```

## Props

```tsx
// Children prop
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <div className="card-body">{children}</div>
    </div>
  );
}

<Card title="User Profile">
  <UserAvatar />
  <UserInfo />
</Card>
```

## Lists and Keys

```tsx
// ✅ Use unique, stable IDs as keys
{users.map(user => (
  <UserCard key={user.id} {...user} />
))}

// ❌ Never use array index as key for dynamic lists
{users.map((user, index) => (
  <UserCard key={index} {...user} /> // BUG: causes issues on reorder/delete
))}
```

## Effects

```tsx
function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchUser() {
      const data = await api.getUser(userId);
      if (!cancelled) setUser(data);
    }

    fetchUser();

    // Cleanup function prevents state updates on unmounted components
    return () => { cancelled = true; };
  }, [userId]); // Re-run when userId changes

  if (!user) return <Spinner />;
  return <div>{user.name}</div>;
}
```

## Interview Questions

1. **What is JSX?** — A syntax extension that lets you write HTML-like code in JavaScript. JSX is transformed into `React.createElement()` calls at build time.

2. **Why do React lists need keys?** — Keys help React identify which items have changed, been added, or removed. They enable efficient reconciliation by matching elements between renders.

3. **What is the difference between controlled and uncontrolled components?** — Controlled: React state drives the input value (`value` + `onChange`). Uncontrolled: DOM manages the value, accessed via `ref`. Prefer controlled.

4. **When does a React component re-render?** — When its state changes, when its parent re-renders (new props), or when its context value changes.

## Checklist

- [ ] All components are function components
- [ ] Props are typed with TypeScript interfaces
- [ ] Lists use stable, unique keys
- [ ] Effects have proper cleanup and dependency arrays
- [ ] No direct DOM manipulation (use React patterns)

## References

- [React Documentation](https://react.dev/)
- [React Learn](https://react.dev/learn)


## Commands & Suggestions

### Installation
To bootstrap a modern React SPA quickly without Next.js, always use Vite:
```bash
# Create a new React + TypeScript project
npm create vite@latest my-react-app -- --template react-ts
cd my-react-app
npm install
npm run dev
```

### Practical Suggestions
- **Use TypeScript:** Never start a new React project in standard JavaScript. The TS template catches 80% of bugs before you even save the file.
- **Strict Mode:** Keep `<React.StrictMode>` enabled in `main.tsx`. If your component breaks or renders twice in dev, it means you have an impure function or a bad `useEffect`.

