# JavaScript Error Handling

> Strategies for catching, creating, and propagating errors effectively.

## Purpose

Proper error handling prevents application crashes, provides meaningful feedback to users, and makes debugging faster. Unhandled errors in production cost users and revenue.

---

## try/catch/finally

```javascript
try {
  const data = JSON.parse(invalidJson);
} catch (error) {
  if (error instanceof SyntaxError) {
    console.error('Invalid JSON:', error.message);
  } else {
    throw error; // Re-throw unexpected errors
  }
} finally {
  cleanup(); // Always runs
}
```

## Custom Error Classes

```javascript
class AppError extends Error {
  constructor(message, statusCode, errorCode) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

class ValidationError extends AppError {
  constructor(message, fields) {
    super(message, 400, 'VALIDATION_ERROR');
    this.fields = fields;
  }
}

// Usage
throw new NotFoundError('User');
throw new ValidationError('Invalid input', { email: 'Required' });
```

## Async Error Handling

```javascript
// ✅ try/catch with async/await
async function getUser(id) {
  try {
    const user = await db.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User');
    return user;
  } catch (error) {
    if (error.isOperational) throw error;
    throw new AppError('Failed to fetch user', 500, 'DB_ERROR');
  }
}

// ❌ Bad: Swallowing errors
async function getUser(id) {
  try {
    return await db.user.findUnique({ where: { id } });
  } catch (error) {
    console.log(error); // Logged but not handled!
    return null; // Caller doesn't know something went wrong
  }
}
```

## Global Error Handlers (Node.js)

```javascript
// Uncaught exception — programming errors
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1); // Must exit — state is corrupted
});

// Unhandled promise rejection
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection:', reason);
  process.exit(1);
});
```

## Interview Questions

1. **What is the difference between operational and programmer errors?** — Operational errors are expected (network failure, invalid input, file not found). Programmer errors are bugs (TypeError, undefined access). Handle operational errors gracefully; crash and restart on programmer errors.

2. **Why should you create custom error classes?** — Custom errors carry context (status codes, error codes, fields) that enable proper error responses. They also allow `instanceof` checks for handling different error types differently.

3. **Should you catch all errors?** — No. Catch errors you can handle meaningfully. Re-throw errors you can't handle. Let unexpected errors propagate to global handlers that log and exit.

## Checklist

- [ ] Custom error classes with status codes
- [ ] try/catch in all async operations
- [ ] Global handlers for uncaught exceptions/rejections
- [ ] Errors logged with context (not swallowed)
- [ ] Operational vs programmer errors distinguished

## References

- [Node.js Error Handling Best Practices](https://github.com/goldbergyoni/nodebestpractices#2-error-handling-practices)
