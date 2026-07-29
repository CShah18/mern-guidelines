# Integration Testing

> Testing how different parts of your application work together.

While unit tests mock everything out, integration tests deliberately connect multiple pieces. The most common integration test in a MERN/Node stack evaluates an entire Express API endpoint, from the HTTP request down to a real (test) database.

## Tools
- **Supertest**: Simulates HTTP requests against an Express app without having to start a real network listener.
- **Vitest / Jest**: The test runner.
- **Test Containers / Dedicated Test DB**: A real database instance used exclusively for testing.

## Setup: The Test Database

**NEVER run integration tests against your development or production database.** They will wipe or corrupt your data.

1. Create a separate database (e.g., `myapp_test`).
2. Before all tests run, reset the schema (via Prisma migrations).
3. Before each test runs, clear all data in the tables to ensure a clean slate.

## Example: Testing an Express Route

```typescript
// __tests__/integration/users.test.ts
import request from 'supertest';
import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import app from '../../src/app'; // Your Express app (not listening on a port)
import prisma from '../../src/lib/prisma';

// Clean the DB before each test so tests don't affect each other
beforeEach(async () => {
  await prisma.user.deleteMany({});
});

describe('POST /api/users', () => {
  it('should create a new user and return 201', async () => {
    const payload = { name: 'Alice', email: 'alice@example.com' };

    // 1. Send the HTTP request
    const response = await request(app)
      .post('/api/users')
      .send(payload);

    // 2. Assert the HTTP response
    expect(response.status).toBe(201);
    expect(response.body.data.email).toBe('alice@example.com');

    // 3. Assert the Database state (Integration check!)
    const dbUser = await prisma.user.findUnique({ 
      where: { email: 'alice@example.com' } 
    });
    expect(dbUser).not.toBeNull();
  });

  it('should return 400 if email is invalid', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({ name: 'Bob', email: 'not-an-email' });

    expect(response.status).toBe(400);
    // The DB should be empty
    const count = await prisma.user.count();
    expect(count).toBe(0);
  });
});
```

## Mocking in Integration Tests

While you want to test the Database, you usually still want to mock **third-party external APIs** (like Stripe, SendGrid, or AWS S3) during integration tests. You don't want to actually charge a credit card every time your test suite runs!

```typescript
// Mocking the email service during an integration test
vi.mock('../../src/services/email.service', () => ({
  sendWelcomeEmail: vi.fn().mockResolvedValue(true)
}));
```

## Interview Questions

1. **What is the difference between a unit test and an integration test for an API route?** — A unit test would test the controller function directly, mocking the `req`, `res`, and the database service. An integration test uses a tool like Supertest to send a real HTTP payload through the Express middleware, into the controller, and into a real test database, ensuring all layers communicate correctly.

2. **Why must the database be cleared `beforeEach` test?** — To ensure test isolation. If Test A creates a user, and Test B expects the database to be empty, Test B will fail if they share state. Tests should be able to run in any order without affecting each other.

## Checklist

- [ ] A dedicated test database is configured (via `DATABASE_URL` in `.env.test`)
- [ ] Database is cleared between tests using `beforeEach`
- [ ] Supertest is used to test the entire Express middleware pipeline
- [ ] Third-party paid/rate-limited APIs (Stripe, Twilio) are mocked

## References
- [Supertest](https://github.com/ladjs/supertest)


## Commands & Suggestions

### Installation
```bash
npm install -D supertest @types/supertest
```

### Practical Suggestions
- **Test Database:** Always run integration tests against a real, isolated test database. Never mock the database here. Tools like **Testcontainers** (which spin up a temporary Docker database specifically for the test run) are excellent for this.
- **Setup & Teardown:** Use `beforeAll()` to run migrations and start the server, and `afterAll()` to truncate tables and close database connections to prevent memory leaks in your test runner.

