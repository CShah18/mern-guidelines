# Why TypeScript

> TypeScript is a typed superset of JavaScript that compiles to plain JavaScript, adding optional static typing and modern features.

## Purpose

TypeScript catches bugs at compile time instead of runtime, provides superior IDE support with autocomplete and refactoring, and makes large codebases maintainable through explicit type contracts.

## Why It Exists

### The Problem with JavaScript

1. **Runtime errors**: `undefined is not a function`, `cannot read property of null` — discovered by users
2. **No type information**: Function parameters have no documented types
3. **Refactoring fear**: Renaming a property might break code in unknown places
4. **No autocomplete**: IDE can't suggest methods without type information
5. **Implicit contracts**: Function signatures don't express what they accept or return

### What TypeScript Provides

- **Static type checking**: Catch errors before code runs
- **Intellisense**: Autocomplete for everything — variables, functions, imports
- **Refactoring safety**: Rename across the entire codebase confidently
- **Self-documenting code**: Types serve as inline documentation
- **Modern JavaScript**: Use latest features with backward-compatible output

## Bad vs Good Examples

```javascript
// ❌ JavaScript — Bug discovered in production
function getUser(id) {
  return fetch(`/api/users/${id}`);  // What does this return? Who knows!
}

const user = await getUser("abc");
console.log(user.name.toUpperCase());  // 💥 Runtime error if user is null
```

```typescript
// ✅ TypeScript — Bug caught at compile time
interface User {
  id: string;
  name: string;
  email: string;
}

async function getUser(id: string): Promise<User | null> {
  const res = await fetch(`/api/users/${id}`);
  if (!res.ok) return null;
  return res.json();
}

const user = await getUser("abc");
console.log(user.name.toUpperCase());
//               ^^^^
// Error: 'user' is possibly 'null'. ✅ Caught before deployment!
```

## When to Use TypeScript

- ✅ Any project with more than one developer
- ✅ Any project expected to last longer than a prototype
- ✅ APIs where request/response shapes matter
- ✅ Libraries consumed by other developers
- ✅ Full-stack projects (share types between frontend and backend)

## When NOT to Use TypeScript

- ❌ Quick throwaway scripts
- ❌ Tiny personal projects where speed matters more than safety
- ❌ Teams completely unfamiliar with typed languages (start with learning TS first)

## Alternatives

| Language/Tool | Strength | Weakness vs TypeScript |
|--------------|----------|----------------------|
| JSDoc types | No build step, works in JS files | Less powerful, verbose, inconsistent tooling |
| Flow | Facebook's type checker | Nearly dead, small community |
| ReScript | Sound type system, fast compiler | Different syntax, small ecosystem |
| Dart | Sound types, Flutter | Different ecosystem entirely |

## Interview Questions

1. **What is the difference between `interface` and `type`?** — Both define object shapes. `interface` supports declaration merging and extends. `type` supports unions, intersections, and mapped types. Use `interface` for objects, `type` for unions and complex types.

2. **What are generics?** — Parameterized types that allow writing reusable, type-safe code. Example: `Array<T>`, `Promise<T>`, or custom `function identity<T>(value: T): T`.

3. **Explain `unknown` vs `any`.** — `any` disables type checking (unsafe). `unknown` is type-safe — you must narrow the type before using the value. Prefer `unknown` over `any`.

4. **What is type narrowing?** — Refining a broad type to a specific type using `typeof`, `instanceof`, `in`, or custom type guards. TypeScript narrows the type within conditional blocks.

## Checklist

- [ ] `strict: true` enabled in tsconfig.json
- [ ] `noUncheckedIndexedAccess: true` for safer array/object access
- [ ] No `any` types (use `unknown` or proper types)
- [ ] Shared types between frontend and backend
- [ ] Path aliases configured (`@/` prefix)
- [ ] Types exported from feature modules

## References

- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [TypeScript Playground](https://www.typescriptlang.org/play)
- [Total TypeScript](https://www.totaltypescript.com/)
