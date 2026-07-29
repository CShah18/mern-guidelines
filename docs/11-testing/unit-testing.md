# Unit Testing

> Testing isolated blocks of code (functions, classes, components) in a controlled environment.

## The Philosophy of Unit Testing

A unit test should evaluate a specific function in isolation. If the function interacts with external dependencies (like a database, file system, or network), those dependencies must be **mocked**. 

If a test actually connects to a database, it is not a unit test; it is an integration test.

## Choosing a Runner (Vitest vs Jest)

For modern Node.js and React projects, **Vitest** is highly recommended over Jest. 
- It is significantly faster (uses Vite's transform pipeline).
- It natively supports ESM and TypeScript without complex Babel/ts-jest configurations.
- The API is almost identical to Jest, making migration trivial.

## 1. Testing Pure Functions

Pure functions (same input always equals same output, no side effects) are the easiest to test.

```typescript
// utils/math.ts
export const calculateDiscount = (price: number, percent: number) => {
  if (price < 0 || percent < 0) throw new Error('Invalid values');
  return price - (price * (percent / 100));
};
```

```typescript
// utils/math.test.ts
import { describe, it, expect } from 'vitest';
import { calculateDiscount } from './math';

describe('calculateDiscount', () => {
  it('should apply the correct discount', () => {
    expect(calculateDiscount(100, 20)).toBe(80);
  });

  it('should throw an error for negative prices', () => {
    // Note: When testing throws, wrap the call in an arrow function
    expect(() => calculateDiscount(-100, 20)).toThrow('Invalid values');
  });
});
```

## 2. Mocking Dependencies

When testing a Service or Controller, you must mock out the database or external APIs.

```typescript
// services/user.service.ts
import prisma from '../lib/prisma';

export class UserService {
  async getUser(id: string) {
    return await prisma.user.findUnique({ where: { id } });
  }
}
```

```typescript
// services/user.service.test.ts
import { describe, it, expect, vi } from 'vitest';
import { UserService } from './user.service';
import prisma from '../lib/prisma';

// 1. Tell Vitest to mock the prisma library
vi.mock('../lib/prisma', () => ({
  default: {
    user: {
      findUnique: vi.fn(), // Create a spy function
    }
  }
}));

describe('UserService', () => {
  it('should fetch a user by ID', async () => {
    // 2. Define what the mock should return for this specific test
    const mockUser = { id: '1', name: 'John' };
    vi.mocked(prisma.user.findUnique).mockResolvedValue(mockUser);

    // 3. Execute the service
    const service = new UserService();
    const result = await service.getUser('1');

    // 4. Assert
    expect(result).toEqual(mockUser);
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: '1' } });
  });
});
```

## 3. AAA Pattern

Always structure your tests using the AAA pattern for readability:

1. **Arrange**: Setup the mocks, variables, and state.
2. **Act**: Call the function being tested.
3. **Assert**: Verify the result or side effects.

## Interview Questions

1. **What is the difference between a Mock and a Stub?** — Both are "test doubles". A Stub provides canned answers to calls made during the test (e.g., returning `{id: 1}` when a DB is queried). A Mock is a stub that *also* records how it was called, allowing you to assert behavior (e.g., `expect(db.query).toHaveBeenCalledWith('SELECT *')`).

2. **Why shouldn't unit tests connect to a real database?** — 1. Speed (unit tests should run in milliseconds). 2. Flakiness (if the DB is down or has dirty data, the test fails, even if the function logic is correct). 3. Isolation (tests should not interfere with each other's data).

## Checklist

- [ ] Business logic and utility functions are heavily unit tested
- [ ] Database calls and external APIs are mocked using `vi.mock`
- [ ] Tests follow the Arrange-Act-Assert (AAA) pattern
- [ ] Tests execute in milliseconds, not seconds

## References
- [Vitest Documentation](https://vitest.dev/)


## Commands & Suggestions

### Installation (Vitest for Node & React)
```bash
npm install -D vitest c8
```

### Practical Suggestions
- **Mocking External Dependencies:** Don't let your unit tests hit real databases or external APIs. Use `vi.mock()` (or `jest.mock()`) to stub out database layers when testing complex business logic in your service files.
- **Coverage isn't everything:** Reaching 100% test coverage is often a waste of time. Focus on testing complex business logic (e.g., calculating cart totals) rather than trivial getter/setter functions. Aim for 80% coverage on critical paths.

