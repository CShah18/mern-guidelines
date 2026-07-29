# React Routing

> Client-side routing with React Router for Single Page Applications (SPAs).

## Setup (React Router v6+)

```tsx
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <About /> },
      { path: 'users/:id', element: <UserProfile /> },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}
```

## Layouts and Outlets

The `Outlet` component renders the matching child route.

```tsx
import { Outlet, Link } from 'react-router-dom';

function RootLayout() {
  return (
    <div className="app-layout">
      <nav>
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
      </nav>
      
      <main>
        {/* Child routes render here */}
        <Outlet />
      </main>
      
      <footer>© 2025 Company</footer>
    </div>
  );
}
```

## Navigation

```tsx
import { useNavigate, Navigate } from 'react-router-dom';

// Programmatic navigation
function LoginForm() {
  const navigate = useNavigate();
  
  const handleSubmit = async () => {
    await login();
    navigate('/dashboard', { replace: true }); // replace prevents back button weirdness
  };
  
  return <form onSubmit={handleSubmit}>...</form>;
}

// Declarative redirect
function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
```

## URL Parameters and Query Strings

```tsx
import { useParams, useSearchParams } from 'react-router-dom';

function UserProfile() {
  // Path params: /users/:id
  const { id } = useParams();

  // Query params: /users/:id?tab=settings
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'profile';

  const setTab = (newTab) => {
    setSearchParams({ tab: newTab });
  };

  return (
    <div>
      <h1>User {id}</h1>
      <button onClick={() => setTab('settings')}>Settings</button>
    </div>
  );
}
```

## Data Loading (React Router v6.4+)

React Router now handles data fetching natively, avoiding waterfall loading.

```tsx
// 1. Define loader
async function userLoader({ params }) {
  const res = await fetch(`/api/users/${params.id}`);
  if (res.status === 404) {
    throw new Response("Not Found", { status: 404 });
  }
  return res.json();
}

// 2. Attach to route
const router = createBrowserRouter([
  {
    path: 'users/:id',
    element: <UserProfile />,
    loader: userLoader,
  }
]);

// 3. Consume in component
import { useLoaderData } from 'react-router-dom';

function UserProfile() {
  const user = useLoaderData(); // Data is already loaded before render!
  return <div>{user.name}</div>;
}
```

## Interview Questions

1. **What is a Single Page Application (SPA)?** — An application that loads a single HTML page. Subsequent navigation is handled by JavaScript updating the DOM and URL without a full page reload from the server.

2. **How does client-side routing work?** — It intercepts URL changes (using the HTML5 History API, `pushState`/`replaceState`), prevents the default browser request, and renders the corresponding React component.

3. **Why use Loaders instead of useEffect for data fetching?** — `useEffect` fetches data *after* the component renders, causing UI flickering and waterfall requests if child components also fetch data. Loaders fetch data *before* rendering the component, solving both issues.

## Checklist

- [ ] Used `createBrowserRouter` (modern v6.4+ approach)
- [ ] Nested routes organized with Layout components and `Outlet`
- [ ] Used `<Link>` instead of `<a>` for internal navigation
- [ ] Protected routes implemented correctly
- [ ] Loaders used for route-level data fetching (where applicable)

## References
- [React Router Documentation](https://reactrouter.com/en/main)


## Commands & Suggestions

### Installation
```bash
npm install react-router-dom localforage match-sorter sort-by
```

### Practical Suggestions
- **Use the Data Router:** Always use `createBrowserRouter` instead of the older `<BrowserRouter>`. It enables powerful features like loaders, actions, and early data fetching before rendering.
- **Code Splitting:** For large apps, use `React.lazy()` and `Suspense` in your route definitions to split your bundle, preventing users from downloading the whole app on the first visit.

