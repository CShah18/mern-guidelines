# Express Error Handling

> Strategies for catching and centralizing error handling to prevent server crashes and leakages.

## 1. The Global Error Handler

In Express, an error-handling middleware is defined just like a regular middleware, except it takes **four** arguments instead of three: `(err, req, res, next)`.

Express knows it's an error handler *because* of the 4 arguments. It must be defined at the very end of your middleware stack, after all routes.

```typescript
// middleware/error.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

export const errorHandler = (
  err: Error | AppError, 
  req: Request, 
  res: Response, 
  next: NextFunction
) => {
  console.error(`[Error] ${err.message}`, err.stack);

  // If it's our custom AppError, we know it's an operational error
  if ('isOperational' in err && err.isOperational) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
  }

  // If it's a programming error or unknown error, don't leak details in production
  if (process.env.NODE_ENV === 'production') {
    return res.status(500).json({
      status: 'error',
      message: 'Something went very wrong!',
    });
  }

  // In development, send the stack trace
  return res.status(500).json({
    status: 'error',
    message: err.message,
    stack: err.stack,
  });
};
```

Mount it in `app.ts`:

```typescript
// app.ts
// ... routes
app.use('/api/users', userRoutes);

// 404 handler for undefined routes
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// MUST BE LAST!
app.use(errorHandler);
```

## 2. The Custom `AppError` Class

Create a custom error class to standardize errors thrown from services or controllers.

```typescript
// utils/AppError.ts
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // Distinguishes from programming bugs

    Error.captureStackTrace(this, this.constructor);
  }
}
```

## 3. Catching Async Errors

Express 4 does **not** catch errors thrown inside `async` functions automatically. If an `async` route throws an error and you don't wrap it in a `try/catch` and call `next(err)`, the server will crash with an `unhandledRejection`.

*(Note: Express 5 beta fixes this, but it is not widely used in production yet).*

### The Solution: Async Handler Wrapper

Instead of putting `try/catch` blocks in every single controller, use a higher-order function to catch async errors and forward them to `next`.

```typescript
// utils/catchAsync.ts
import { Request, Response, NextFunction } from 'express';

type AsyncFunction = (req: Request, res: Response, next: NextFunction) => Promise<any>;

export const catchAsync = (fn: AsyncFunction) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Execute the function, and if it rejects, catch the error and pass to next()
    fn(req, res, next).catch(next); 
  };
};
```

### Using the Wrapper in Controllers

```typescript
// controllers/user.controller.ts
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';

export class UserController {
  // Look ma, no try/catch!
  getUser = catchAsync(async (req: Request, res: Response) => {
    const user = await db.users.findById(req.params.id);
    
    if (!user) {
      // Throwing immediately jumps to the global error handler
      throw new AppError('User not found', 404); 
    }
    
    res.json(user);
  });
}
```

## Interview Questions

1. **How does Express know a middleware is an error handler?** — By its signature. Error handling middleware functions must have exactly four arguments: `(err, req, res, next)`.

2. **Why do async Express routes crash the server if they throw an error without a try/catch?** — Express 4 uses standard callback mechanisms under the hood. It doesn't await your route handlers. Therefore, if a Promise rejects and there is no catch block to call `next(err)`, the error escapes Express entirely, triggering an unhandled promise rejection in Node.js, which crashes the process.

3. **What is an operational error vs a programming error?** — Operational errors are anticipated issues (e.g., user not found, invalid input, database timeout) that you handle gracefully. Programming errors are bugs (e.g., reading a property of `undefined`, syntax errors) that indicate the application is in an unstable state.

## Checklist

- [ ] Global error handler implemented with 4 arguments `(err, req, res, next)`
- [ ] Global error handler placed at the very bottom of the middleware stack
- [ ] Custom `AppError` class used for operational errors
- [ ] All async controllers wrapped in `catchAsync` to prevent unhandled rejections
- [ ] Error stacks hidden in production responses

## References
- [Express Error Handling](https://expressjs.com/en/guide/error-handling.html)


## Commands & Suggestions

### Installation
```bash
npm install express-async-errors
```

### Practical Suggestions
- **No More Try/Catch Hell:** Instead of wrapping every controller in `try/catch`, install `express-async-errors` and import it at the top of your `server.ts`. It automatically passes any unhandled Promise rejections straight to your global error middleware.
- **Fail Fast for Programmer Errors:** If you detect a memory leak or a missing `DATABASE_URL` env variable at startup, don't try to gracefully handle it. Use `process.exit(1)` and let PM2 or Docker restart the container.

