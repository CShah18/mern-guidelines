# Error Standardization

> Creating a predictable error shape for frontend clients and API consumers.

If your API throws errors in 5 different shapes, the frontend code required to display an error message becomes a nightmare of `if/else` checks. 

**Bad API Responses (Inconsistent):**
- Route A: `{ "error": "Invalid email" }`
- Route B: `{ "message": "Not found", "code": 404 }`
- Route C: `Error: Something went wrong` (Raw string)
- Route D: `{ "errors": [{ "field": "email", "msg": "Required" }] }`

## 1. The Standard Error Payload

Establish a single JSON structure that all errors in your API must conform to.

```typescript
// The standard interface expected by the frontend
interface ApiErrorResponse {
  status: 'error' | 'fail'; // 'fail' for 4xx (client error), 'error' for 5xx (server error)
  message: string;          // Human-readable message to display to the user
  code?: string;            // Machine-readable code (e.g., 'AUTH_INVALID_TOKEN')
  errors?: Array<{          // Array of validation errors
    field: string;
    message: string;
  }>;
  stack?: string;           // ONLY in development!
}
```

## 2. Operational vs Programmer Errors

This is the most important distinction in Node.js error handling.

### Operational Errors
These represent expected run-time problems. They are not bugs.
- User input is invalid (e.g., malformed email).
- Database failed to connect (network timeout).
- User requested an ID that doesn't exist.
- Rate limit exceeded.

**How to handle:** Use a custom `AppError` class, pass it to the `next()` middleware, and let the global error handler send a formatted `ApiErrorResponse` to the user. Do not crash the application.

### Programmer Errors
These represent bugs in your code.
- Trying to read property of `undefined`.
- Calling an asynchronous function without `await`.
- Syntax errors.
- Out of memory errors.

**How to handle:** Let the application crash! If a programmer error occurs, the application is in an unstable, unpredictable state. PM2 or Kubernetes will instantly restart the process to return it to a clean state.

## 3. The `AppError` Class

Create a base class for all operational errors to ensure they conform to your standard payload.

```typescript
// utils/AppError.ts
export class AppError extends Error {
  public statusCode: number;
  public status: 'fail' | 'error';
  public isOperational: boolean;
  public code?: string;

  constructor(message: string, statusCode: number, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // Crucial flag!
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}
```

## 4. The Global Error Handler

This middleware sits at the very end of your Express pipeline.

```typescript
// middleware/errorHandler.ts
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  // If it's an expected operational error, send our standardized payload
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      code: err.code,
    });
  }

  // If it's a programmer error (a bug), log it heavily...
  logger.error('CRITICAL BUG 💥', err);

  // ...and send a generic message to the client so we don't leak details
  return res.status(500).json({
    status: 'error',
    message: 'An unexpected error occurred.',
  });
};
```

## Interview Questions

1. **Why is it dangerous to catch a Programmer Error and try to continue running the application?** — A programmer error (like a `ReferenceError`) implies the code is flawed and the application state is unpredictable. Continuing execution could result in data corruption, memory leaks, or sending incorrect data to other users. It is safer to crash (fail fast) and let a process manager restart a clean instance.

2. **Why do we separate the HTTP status code from an internal error `code`?** — HTTP status codes are generic (e.g., `400 Bad Request`). An internal error code (e.g., `PAYMENT_DECLINED_INSUFFICIENT_FUNDS`) allows the frontend to write specific logic (like showing a "Top Up Account" button) without parsing the human-readable `message` string, which might change or be translated.

## Checklist

- [ ] All API responses conform to a strict, typed error payload
- [ ] Custom `AppError` class differentiates operational errors from bugs
- [ ] Programmer errors crash the process and trigger a restart
- [ ] Stack traces are stripped from production responses

## References
- [Joyent: Error Handling in Node.js](https://www.joyent.com/node-js/production/design/errors)
