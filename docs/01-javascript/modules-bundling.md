# Modules & Bundling

> Understanding JavaScript module systems and how bundlers package code for production.

## Purpose

Modules allow you to split code into separate files, control scope, and manage dependencies. Bundlers combine these modules into optimized files for the browser.

---

## Module Systems

### ES Modules (ESM) — The Standard

```javascript
// math.js — Named exports
export function add(a, b) { return a + b; }
export const PI = 3.14159;

// Default export
export default class Calculator { /* ... */ }

// app.js — Imports
import Calculator, { add, PI } from './math.js';
import * as math from './math.js';

// Dynamic import (code splitting)
const { heavyFunction } = await import('./heavy-module.js');
```

### CommonJS (CJS) — Node.js Legacy

```javascript
// math.js
function add(a, b) { return a + b; }
module.exports = { add };
// OR
exports.add = add;

// app.js
const { add } = require('./math');
```

### Comparison

| Feature | ES Modules | CommonJS |
|---------|-----------|----------|
| Syntax | `import/export` | `require/module.exports` |
| Loading | Static (compile time) | Dynamic (runtime) |
| Tree shaking | ✅ Yes | ❌ No |
| Top-level await | ✅ Yes | ❌ No |
| Browser support | ✅ Native | ❌ Needs bundler |
| Use in 2025 | ✅ Standard | Legacy only |

**Rule: Use ES Modules for all new code.** Set `"type": "module"` in `package.json`.

---

## Bundlers

### Why Bundlers Exist

1. **Module resolution**: Browsers need bundled files, not 500 separate imports
2. **Transpilation**: Convert TypeScript/JSX to JavaScript
3. **Tree shaking**: Remove unused code
4. **Code splitting**: Lazy-load routes and heavy components
5. **Asset optimization**: Compress, minify, fingerprint files

### Vite (Recommended)

```bash
npm create vite@latest my-app -- --template react-ts
```

- Uses native ES Modules in development (instant startup)
- Rollup for production builds
- Built-in HMR, TypeScript, JSX
- 10-100x faster than Webpack

### Webpack (Legacy but Widespread)

Still used by many projects. Understanding it helps when working with older codebases.

---

## Tree Shaking

```javascript
// utils.js — 1000 functions
export function formatDate() { /* ... */ }
export function formatCurrency() { /* ... */ }
export function formatPhone() { /* ... */ }
// ... 997 more

// app.js — only imports one
import { formatDate } from './utils';
// Tree shaking removes the other 999 functions from the bundle ✅

// ❌ Barrel exports can break tree shaking
// index.js
export * from './formatDate';
export * from './formatCurrency';
export * from './formatPhone';
// Importing from index.js may include ALL modules
```

---

## Code Splitting

```javascript
// React lazy loading (route-level splitting)
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Settings = lazy(() => import('./pages/Settings'));

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Suspense>
  );
}
```

## Interview Questions

1. **What is the difference between ESM and CommonJS?** — ESM uses `import/export`, is statically analyzable (tree-shakable), and is the JavaScript standard. CommonJS uses `require/module.exports`, loads dynamically at runtime, and is Node.js legacy.

2. **What is tree shaking?** — The process of eliminating dead (unused) code from the production bundle. Only works with ES Modules because their imports/exports are statically analyzable.

3. **What is code splitting?** — Breaking the application bundle into smaller chunks loaded on demand. Reduces initial load time by only loading code needed for the current route.

## Checklist

- [ ] Using ES Modules (`"type": "module"` in package.json)
- [ ] Named exports preferred over default exports (better tree shaking)
- [ ] Code splitting on route boundaries
- [ ] Barrel exports used sparingly
- [ ] Dynamic imports for heavy components
- [ ] Bundle size monitored

## References

- [MDN — JavaScript Modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
- [Vite Documentation](https://vitejs.dev/)
