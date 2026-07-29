# TypeScript Fundamentals

> Core TypeScript concepts: type annotations, inference, basic types, and configuration.

## Purpose

TypeScript adds a type system on top of JavaScript. It catches errors at compile time, provides superior IDE support, and serves as living documentation for your code.

---

## Basic Types

```typescript
// Primitives
const name: string = 'John';
const age: number = 30;
const isActive: boolean = true;
const nothing: null = null;
const notDefined: undefined = undefined;

// Arrays
const numbers: number[] = [1, 2, 3];
const names: Array<string> = ['John', 'Jane'];

// Tuple
const pair: [string, number] = ['age', 30];

// Object
const user: { name: string; age: number; email?: string } = {
  name: 'John',
  age: 30,
};

// any (escape hatch — AVOID)
const data: any = 'anything'; // Disables type checking

// unknown (safe alternative to any)
const input: unknown = getUserInput();
if (typeof input === 'string') {
  console.log(input.toUpperCase()); // Safe after narrowing
}

// void (functions that don't return)
function log(message: string): void {
  console.log(message);
}

// never (functions that never return)
function throwError(message: string): never {
  throw new Error(message);
}
```

---

## Interfaces & Types

```typescript
// Interface — for object shapes
interface User {
  id: string;
  name: string;
  email: string;
  age?: number;                    // Optional
  readonly createdAt: Date;        // Cannot be modified
}

// Type alias — for any type
type Status = 'active' | 'inactive' | 'banned'; // Union
type ID = string | number;                        // Union
type UserWithPosts = User & { posts: Post[] };    // Intersection

// Extending interfaces
interface Admin extends User {
  permissions: string[];
}

// Extending types
type AdminType = User & {
  permissions: string[];
};
```

### When to use `interface` vs `type`

| Use `interface` when | Use `type` when |
|---------------------|-----------------|
| Defining object shapes | Defining union types |
| You want declaration merging | Defining tuple types |
| Extending other interfaces | Creating mapped/utility types |
| Defining class contracts | Creating complex type compositions |

---

## Type Inference

```typescript
// TypeScript infers types automatically
const name = 'John';           // string (inferred)
const age = 30;                 // number (inferred)
const users = ['John', 'Jane']; // string[] (inferred)

// Function return type inference
function add(a: number, b: number) {
  return a + b; // Return type inferred as number
}

// When to add explicit types:
// 1. Function parameters (always)
// 2. Return types (recommended for public APIs)
// 3. Variables when inference isn't clear enough
```

---

## Type Narrowing

```typescript
function processValue(value: string | number | null) {
  // typeof guard
  if (typeof value === 'string') {
    return value.toUpperCase(); // TypeScript knows it's string
  }
  if (typeof value === 'number') {
    return value.toFixed(2); // TypeScript knows it's number
  }
  return null; // TypeScript knows it's null
}

// instanceof guard
function formatError(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

// in operator guard
interface Dog { bark(): void; }
interface Cat { meow(): void; }

function makeSound(animal: Dog | Cat) {
  if ('bark' in animal) {
    animal.bark(); // TypeScript knows it's Dog
  } else {
    animal.meow(); // TypeScript knows it's Cat
  }
}

// Discriminated unions (recommended pattern)
type Result<T> =
  | { success: true; data: T }
  | { success: false; error: string };

function handleResult(result: Result<User>) {
  if (result.success) {
    console.log(result.data.name); // TS knows data exists
  } else {
    console.error(result.error); // TS knows error exists
  }
}
```

---

## tsconfig.json

```json
{
  "compilerOptions": {
    // Strictness (always enable all)
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,

    // Module
    "module": "ESNext",
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "resolveJsonModule": true,

    // Target
    "target": "ES2022",
    "lib": ["ES2022"],

    // Output
    "outDir": "dist",
    "rootDir": "src",
    "declaration": true,
    "sourceMap": true,

    // Path aliases
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    },

    // Other
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

---

## Interview Questions

1. **What is the difference between `any` and `unknown`?** — `any` disables type checking entirely. `unknown` is type-safe — you must narrow the type before using the value. Always prefer `unknown` over `any`.

2. **What are discriminated unions?** — Union types that share a common literal property (discriminant) which TypeScript uses to narrow the type. Pattern: `{ type: 'success', data: T } | { type: 'error', message: string }`.

3. **What does `strict: true` enable?** — Enables all strict type-checking options: `strictNullChecks`, `strictFunctionTypes`, `strictBindCallApply`, `strictPropertyInitialization`, `noImplicitAny`, `noImplicitThis`, `alwaysStrict`.

4. **What is type narrowing?** — Refining a broad type to a specific type using runtime checks (`typeof`, `instanceof`, `in`, discriminants). TypeScript tracks these checks in the control flow.

## Checklist

- [ ] `strict: true` in tsconfig.json
- [ ] No `any` types (use `unknown` or proper types)
- [ ] Function parameters always typed
- [ ] Discriminated unions for result types
- [ ] Path aliases configured
- [ ] Type narrowing used instead of type assertions

## References

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/)
- [Total TypeScript](https://www.totaltypescript.com/)
