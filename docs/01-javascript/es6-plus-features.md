# ES6+ Features

> Modern JavaScript features from ES2015 (ES6) through ES2024 that every MERN developer should use.

## Purpose

ES6+ features make JavaScript code more concise, readable, and less error-prone. These aren't optional nice-to-haves — they're the standard for modern MERN development.

---

## Destructuring

```javascript
// Object destructuring
const { name, age, email } = user;
const { name: userName, ...rest } = user; // Rename + rest

// Array destructuring
const [first, second, ...remaining] = items;
const [, , third] = items; // Skip elements

// Nested destructuring
const { address: { street, city } } = user;

// Default values
const { role = 'user', theme = 'dark' } = config;

// Function parameters
function createUser({ name, email, role = 'user' }) {
  return { name, email, role };
}
```

## Spread & Rest Operators

```javascript
// Spread — expand elements
const merged = { ...defaults, ...userConfig }; // Objects
const combined = [...arr1, ...arr2];           // Arrays
const copy = { ...original };                   // Shallow copy

// Rest — collect remaining elements
function log(message, ...args) {
  console.log(message, ...args);
}
```

## Template Literals

```javascript
const greeting = `Hello, ${user.name}!`;
const multiline = `
  <div>
    <h1>${title}</h1>
    <p>${description}</p>
  </div>
`;

// Tagged templates
function sql(strings, ...values) {
  return { text: strings.join('$'), values };
}
const query = sql`SELECT * FROM users WHERE id = ${userId}`;
```

## Optional Chaining & Nullish Coalescing

```javascript
// Optional chaining (?.)
const street = user?.address?.street;        // Property access
const first = users?.[0];                     // Array access
const result = user?.getProfile?.();          // Method call

// Nullish coalescing (??)
const port = config.port ?? 3000;            // null/undefined only
const name = user.name ?? 'Anonymous';

// Logical assignment
user.name ??= 'Anonymous';  // Assign if null/undefined
user.role ||= 'user';       // Assign if falsy
user.settings &&= validate(user.settings); // Assign if truthy
```

## Modern Array/Object Methods

```javascript
// Object.entries / Object.fromEntries
const entries = Object.entries({ a: 1, b: 2 }); // [['a',1], ['b',2]]
const obj = Object.fromEntries(entries);

// Array.at() — negative indexing
const last = arr.at(-1);
const secondLast = arr.at(-2);

// structuredClone — deep copy
const deep = structuredClone(complexObject);

// Object.hasOwn() — safer than hasOwnProperty
Object.hasOwn(obj, 'key'); // true/false

// Array.findLast / Array.findLastIndex
const lastEven = [1, 2, 3, 4].findLast(n => n % 2 === 0); // 4

// Object.groupBy (ES2024)
const grouped = Object.groupBy(users, user => user.role);
// { admin: [...], user: [...] }
```

## Modules (import/export)

```javascript
// Named exports
export function formatDate(date) { /* ... */ }
export const MAX_RETRIES = 3;

// Default export
export default class UserService { /* ... */ }

// Imports
import UserService from './user.service';
import { formatDate, MAX_RETRIES } from './utils';
import * as utils from './utils';

// Dynamic import (code splitting)
const module = await import('./heavy-module');
```

## Map & Set

```javascript
// Map — any type as key, ordered, iterable
const cache = new Map();
cache.set(userObj, 'cached data'); // Object as key!
cache.get(userObj);
cache.has(userObj);
cache.size;

// Set — unique values only
const unique = new Set([1, 2, 2, 3]); // {1, 2, 3}
unique.add(4);
unique.has(3); // true
const uniqueArray = [...unique]; // [1, 2, 3, 4]

// Deduplicate array
const deduped = [...new Set(arrayWithDupes)];
```

## Interview Questions

1. **What is destructuring?** — Syntax for extracting values from objects/arrays into distinct variables. Reduces verbose property access and enables default values.

2. **Explain the difference between spread and rest operators.** — Both use `...` syntax. Spread expands an iterable into individual elements. Rest collects remaining elements into an array/object.

3. **What is `structuredClone`?** — A built-in function for deep cloning objects, handling circular references, Maps, Sets, and more. Unlike `JSON.parse(JSON.stringify())`, it handles non-JSON-safe types.

## Checklist

- [ ] Using destructuring for object/array access
- [ ] Using spread for immutable operations
- [ ] Using template literals for string interpolation
- [ ] Using optional chaining for safe property access
- [ ] Using nullish coalescing for default values
- [ ] Using ES Modules (import/export)
- [ ] Using Map/Set where appropriate

## References

- [MDN — JavaScript Reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- [TC39 Proposals](https://github.com/tc39/proposals)
