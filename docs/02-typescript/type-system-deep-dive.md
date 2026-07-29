# TypeScript Type System Deep Dive

> Union types, intersection types, literal types, discriminated unions, and advanced type patterns.

## Union Types

```typescript
type Status = 'active' | 'inactive' | 'banned';
type ID = string | number;

function formatId(id: ID): string {
  if (typeof id === 'string') return id.toUpperCase();
  return id.toString().padStart(6, '0');
}
```

## Intersection Types

```typescript
type HasId = { id: string };
type HasTimestamps = { createdAt: Date; updatedAt: Date };
type BaseEntity = HasId & HasTimestamps;

interface User extends BaseEntity {
  name: string;
  email: string;
}
```

## Discriminated Unions

```typescript
// Pattern: Common discriminant property
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'rectangle'; width: number; height: number }
  | { kind: 'triangle'; base: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle': return Math.PI * shape.radius ** 2;
    case 'rectangle': return shape.width * shape.height;
    case 'triangle': return (shape.base * shape.height) / 2;
  }
}

// API response pattern
type ApiResult<T> =
  | { status: 'success'; data: T }
  | { status: 'error'; error: { code: string; message: string } }
  | { status: 'loading' };
```

## Mapped Types

```typescript
// Make all properties optional strings
type Stringify<T> = { [K in keyof T]: string };

// Conditional types
type IsString<T> = T extends string ? true : false;
type A = IsString<string>; // true
type B = IsString<number>; // false

// Template literal types
type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';
type Endpoint = `/api/${string}`;
type Route = `${HttpMethod} ${Endpoint}`;
```

## Type Guards

```typescript
// Custom type guard
function isUser(value: unknown): value is User {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    'email' in value
  );
}

// Assertion function
function assertDefined<T>(value: T | null | undefined, name: string): asserts value is T {
  if (value === null || value === undefined) {
    throw new Error(`${name} is not defined`);
  }
}
```

## Interview Questions

1. **What is a discriminated union?** — A union type where each member has a common literal property (discriminant) that TypeScript uses to narrow the type in switch/if statements.

2. **What is a type guard?** — A function that narrows a type using `is` return type annotation (`value is Type`). Allows TypeScript to track the narrowed type in subsequent code.

3. **Explain mapped types.** — Types created by iterating over keys of another type with `[K in keyof T]`. Used to transform existing types (make optional, readonly, change value types).

## References

- [TypeScript Advanced Types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)
