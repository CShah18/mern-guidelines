# TypeScript Generics

> Write reusable, type-safe code that works with any type.

## Purpose

Generics allow you to write functions, classes, and interfaces that work with multiple types while maintaining type safety. They're the foundation of reusable TypeScript code.

---

## Basic Generics

```typescript
// Generic function
function identity<T>(value: T): T {
  return value;
}
identity<string>('hello'); // string
identity(42);               // number (inferred)

// Generic interface
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
  timestamp: Date;
}

const userResponse: ApiResponse<User> = {
  data: { id: '1', name: 'John', email: 'john@example.com' },
  status: 200,
  message: 'Success',
  timestamp: new Date(),
};

// Generic type alias
type Nullable<T> = T | null;
type AsyncResult<T> = Promise<ApiResponse<T>>;
```

## Constrained Generics

```typescript
// Constrain T to objects with an id property
function findById<T extends { id: string }>(items: T[], id: string): T | undefined {
  return items.find(item => item.id === id);
}

// Constrain T to be a key of an object
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const user = { name: 'John', age: 30 };
getProperty(user, 'name');  // string
getProperty(user, 'age');   // number
getProperty(user, 'email'); // ❌ Error: 'email' is not a key of user

// Multiple constraints
function merge<T extends object, U extends object>(a: T, b: U): T & U {
  return { ...a, ...b };
}
```

## Common Generic Patterns

```typescript
// Service with generic CRUD
interface Repository<T extends { id: string }> {
  findById(id: string): Promise<T | null>;
  findAll(filter?: Partial<T>): Promise<T[]>;
  create(data: Omit<T, 'id'>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T>;
  delete(id: string): Promise<void>;
}

class UserRepository implements Repository<User> {
  async findById(id: string) { /* ... */ }
  async findAll(filter?: Partial<User>) { /* ... */ }
  async create(data: Omit<User, 'id'>) { /* ... */ }
  async update(id: string, data: Partial<User>) { /* ... */ }
  async delete(id: string) { /* ... */ }
}

// Generic Result type
type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

function divide(a: number, b: number): Result<number, string> {
  if (b === 0) return { ok: false, error: 'Division by zero' };
  return { ok: true, value: a / b };
}
```

## Interview Questions

1. **What are generics and why use them?** — Generics are type parameters that allow creating reusable components that work with any type while maintaining type safety. Without generics, you'd use `any` (unsafe) or duplicate code for each type.

2. **What does `T extends keyof U` mean?** — `T` is constrained to be one of the keys of type `U`. This ensures type-safe property access on objects.

3. **What is the difference between `<T>` and `<T extends object>`?** — `<T>` accepts any type. `<T extends object>` constrains T to object types only, excluding primitives.

## References

- [TypeScript Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
