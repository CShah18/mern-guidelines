# React Component Patterns

> Advanced design patterns for building flexible, reusable, and maintainable React components.

## 1. Composition (The Foundation)

React is built on composition. Instead of passing massive props objects, pass children.

```tsx
// ❌ Bad: Prop drilling, inflexible
function Layout({ headerTitle, sidebarLinks, footerText, mainContent }) {
  return (
    <div className="layout">
      <Header title={headerTitle} />
      <Sidebar links={sidebarLinks} />
      <main>{mainContent}</main>
      <Footer text={footerText} />
    </div>
  );
}

// ✅ Good: Composition (Slots pattern)
function Layout({ header, sidebar, children, footer }) {
  return (
    <div className="layout">
      {header}
      {sidebar}
      <main>{children}</main>
      {footer}
    </div>
  );
}

// Usage
<Layout
  header={<Header title="Dashboard" />}
  sidebar={<Sidebar links={adminLinks} />}
  footer={<Footer />}
>
  <DashboardContent />
</Layout>
```

## 2. Compound Components

Used for components that belong together and share implicit state (e.g., Tabs, Select, Accordion).

```tsx
import React, { createContext, useContext, useState } from 'react';

// 1. Create Context
const TabsContext = createContext();

// 2. Parent Component
function Tabs({ children, defaultIndex = 0 }) {
  const [activeIndex, setActiveIndex] = useState(defaultIndex);
  return (
    <TabsContext.Provider value={{ activeIndex, setActiveIndex }}>
      <div className="tabs">{children}</div>
    </TabsContext.Provider>
  );
}

// 3. Child Components
Tabs.List = function TabsList({ children }) {
  return <div className="tabs-list">{children}</div>;
};

Tabs.Tab = function Tab({ index, children }) {
  const { activeIndex, setActiveIndex } = useContext(TabsContext);
  const isActive = activeIndex === index;
  return (
    <button className={isActive ? 'active' : ''} onClick={() => setActiveIndex(index)}>
      {children}
    </button>
  );
};

Tabs.Panels = function TabsPanels({ children }) {
  return <div className="tabs-panels">{children}</div>;
};

Tabs.Panel = function Panel({ index, children }) {
  const { activeIndex } = useContext(TabsContext);
  return activeIndex === index ? <div>{children}</div> : null;
};

// Usage
function App() {
  return (
    <Tabs>
      <Tabs.List>
        <Tabs.Tab index={0}>Profile</Tabs.Tab>
        <Tabs.Tab index={1}>Settings</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panels>
        <Tabs.Panel index={0}><ProfileForm /></Tabs.Panel>
        <Tabs.Panel index={1}><SettingsForm /></Tabs.Panel>
      </Tabs.Panels>
    </Tabs>
  );
}
```

## 3. Render Props

Pass a function as a prop to share logic without dictating UI. (Often replaced by custom hooks nowadays, but still useful for JSX inversion).

```tsx
// Logic Component
function MouseTracker({ render }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  return (
    <div style={{ height: '100vh' }} onMouseMove={e => setPos({ x: e.clientX, y: e.clientY })}>
      {render(pos)}
    </div>
  );
}

// Usage
<MouseTracker render={({ x, y }) => (
  <h1>The mouse is at {x}, {y}</h1>
)} />
```

## 4. Higher-Order Components (HOC)

A function that takes a component and returns a new component. (Mostly replaced by hooks, but still seen in older codebases or specific library integrations).

```tsx
function withAuth(WrappedComponent) {
  return function WithAuth(props) {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) return <Spinner />;
    if (!isAuthenticated) return <Redirect to="/login" />;

    return <WrappedComponent {...props} />;
  };
}

// Usage
const ProtectedDashboard = withAuth(Dashboard);
```

## 5. Control Props (Controlled vs Uncontrolled)

Allowing a component to manage its own state (uncontrolled) OR have its state managed by a parent (controlled).

```tsx
function Toggle({ isToggled, onToggle, defaultToggled = false }) {
  // If `isToggled` is undefined, we manage our own state
  const isControlled = isToggled !== undefined;
  
  const [internalState, setInternalState] = useState(defaultToggled);
  
  const state = isControlled ? isToggled : internalState;
  
  const handleToggle = () => {
    if (!isControlled) {
      setInternalState(!state);
    }
    onToggle?.(!state);
  };

  return <button onClick={handleToggle}>{state ? 'ON' : 'OFF'}</button>;
}
```

## Interview Questions

1. **What are Compound Components?** — A pattern where multiple components work together to form a cohesive UI (like `<select>` and `<option>`), sharing implicit state via React Context to avoid prop drilling.

2. **Why favor Composition over Prop Drilling?** — Composition allows you to assemble UI components declaratively using the `children` prop (or custom slot props). It prevents intermediate components from needing to know about props they don't use.

3. **When would you use a Render Prop vs a Custom Hook?** — Use a custom hook when sharing purely stateful/effect logic. Use a render prop when the shared logic needs to wrap or directly control the rendering of specific JSX elements based on internal state.

## Checklist

- [ ] Used Composition to avoid prop drilling through layout components
- [ ] Applied Compound Components for complex, multi-part UI elements (Tabs, Accordions)
- [ ] Supported both controlled and uncontrolled usage for generic input components

## References
- [React Docs: Passing Props to a Component](https://react.dev/learn/passing-props-to-a-component)
- [Advanced React Patterns (Kent C. Dodds)](https://kentcdodds.com/blog/advanced-react-component-patterns)
