# TypeScript Utility Types

> Built-in type transformations that reduce boilerplate and improve type safety.

## Essential Utility Types

```typescript
interface User {
  id: string;
  name: string;
  email: string;
  age: number;
  role: 'admin' | 'user';
}

// Partial<T> — All properties optional
type UpdateUserDTO = Partial<User>;
// { id?: string; name?: string; email?: string; age?: number; role?: 'admin' | 'user' }

// Required<T> — All properties required
type StrictUser = Required<User>;

// Pick<T, K> — Select specific properties
type UserPreview = Pick<User, 'id' | 'name'>;
// { id: string; name: string }

// Omit<T, K> — Remove specific properties
type CreateUserDTO = Omit<User, 'id'>;
// { name: string; email: string; age: number; role: 'admin' | 'user' }

// Record<K, V> — Create object type from keys and values
type UserRoles = Record<string, 'admin' | 'user'>;
// { [key: string]: 'admin' | 'user' }

// Readonly<T> — All properties readonly
type ImmutableUser = Readonly<User>;

// Extract<T, U> — Extract types from union
type StringOrNumber = Extract<string | number | boolean, string | number>;
// string | number

// Exclude<T, U> — Remove types from union
type NonString = Exclude<string | number | boolean, string>;
// number | boolean

// NonNullable<T> — Remove null and undefined
type DefiniteString = NonNullable<string | null | undefined>;
// string

// ReturnType<T> — Get function return type
function getUser() { return { id: '1', name: 'John' }; }
type UserReturn = ReturnType<typeof getUser>;
// { id: string; name: string }

// Parameters<T> — Get function parameter types
type GetUserParams = Parameters<typeof getUser>;
// []

// Awaited<T> — Unwrap Promise type
type ResolvedUser = Awaited<Promise<User>>;
// User
```

## Common Patterns

```typescript
// API response wrapper
type ApiResponse<T> = {
  data: T;
  meta: { page: number; total: number };
};

// Create and update DTOs from base type
type CreatePostDTO = Omit<Post, 'id' | 'createdAt' | 'updatedAt'>;
type UpdatePostDTO = Partial<Omit<Post, 'id' | 'createdAt'>>;

// Make specific fields optional
type WithOptional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
type UserWithOptionalAge = WithOptional<User, 'age'>;

// Make specific fields required
type WithRequired<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;
```

## Interview Questions

1. **What is `Partial<T>` and when would you use it?** — Makes all properties optional. Use for update DTOs where only changed fields are sent.

2. **What is the difference between `Pick` and `Omit`?** — `Pick<T, K>` selects specified properties. `Omit<T, K>` removes specified properties. They're inverses of each other.

3. **How do you get the return type of a function?** — `ReturnType<typeof functionName>`. Use `Awaited<ReturnType<typeof fn>>` for async functions.

## References

- [TypeScript Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
