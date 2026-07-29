# Node.js Modules (CJS vs ESM)

> Understanding CommonJS and ECMAScript Modules in Node.js.

## The Two Systems

Node.js historically used **CommonJS** (`require`). Modern JavaScript uses **ECMAScript Modules** (`import`). Node.js now supports both, but they have different rules and can be tricky to mix.

---

## 1. CommonJS (CJS) — The Legacy Way

Default in Node.js unless configured otherwise.

```javascript
// math.js
function add(a, b) { return a + b; }
module.exports = { add };

// app.js
const { add } = require('./math');
console.log(add(1, 2));

// Built-in globals available ONLY in CJS:
console.log(__dirname);  // Directory of current file
console.log(__filename); // Absolute path to current file
```

**Characteristics:**
- Synchronous loading.
- Loaded at runtime.
- Not easily statically analyzable (poor tree-shaking).

---

## 2. ECMAScript Modules (ESM) — The Modern Way

The standard for modern JavaScript (browsers, Deno, Bun, frontend bundlers).

### How to enable ESM in Node.js:
Add `"type": "module"` to your `package.json`.

```javascript
// package.json
{
  "name": "my-app",
  "type": "module"
}
```

```javascript
// math.js
export function add(a, b) { return a + b; }

// app.js
// ⚠️ MANDATORY: You MUST include the file extension in relative imports in ESM!
import { add } from './math.js'; 
console.log(add(1, 2));

// Top-level await is supported!
const data = await fetch('https://api.example.com');
```

**Characteristics:**
- Asynchronous loading.
- Parsed at compile time.
- Statically analyzable (excellent tree-shaking).
- `__dirname` and `__filename` do NOT exist.

### Getting `__dirname` in ESM

```javascript
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
```

---

## 3. Mixing CJS and ESM (The Danger Zone)

If you must mix them, here are the rules:

| Action | Allowed? | Syntax |
|--------|----------|--------|
| ESM importing CJS | ✅ Yes | `import cjs from 'cjs-module'` (Default import only) |
| CJS requiring ESM | ❌ No | `require('esm-module')` throws an error! |
| CJS dynamic import ESM | ✅ Yes | `const esm = await import('esm-module')` |

*Note: Many popular npm packages are migrating to "ESM-only". If your project is CJS, you will not be able to `require` them. This is why you should start all new Node.js projects with ESM (`"type": "module"`).*

---

## 4. Module Resolution

When you `require('express')` or `import 'express'`, Node.js looks for it in this order:
1. Core modules (e.g., `fs`, `path`, `http`).
2. `./node_modules/express` in the current directory.
3. `../node_modules/express` in the parent directory.
4. Up to the root of the file system.

## Interview Questions

1. **What is the difference between `require` and `import`?** — `require` (CommonJS) is synchronous and evaluated at runtime. `import` (ESM) is asynchronous, parsed at compile time, allows for top-level await, and is the official JavaScript standard.

2. **Why do I get a "require is not defined" error?** — You added `"type": "module"` to your package.json, which turns your files into ES Modules. ES Modules do not have the `require` function. You must use `import` instead.

3. **Why do I get a "Cannot use import statement outside a module" error?** — You are trying to use `import` in a file that Node.js treats as CommonJS. You must either rename the file to `.mjs` or add `"type": "module"` to your package.json.

## Checklist

- [ ] New projects use `"type": "module"`
- [ ] Relative ESM imports include file extensions (`import './file.js'`)
- [ ] Aware of how to construct `__dirname` in ESM if needed

## References
- [Node.js Modules: ECMAScript modules](https://nodejs.org/api/esm.html)
- [Node.js Modules: CommonJS modules](https://nodejs.org/api/modules.html)
