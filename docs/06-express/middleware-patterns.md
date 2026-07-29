# Express Middleware Patterns

> Understanding and building the Express request processing pipeline.

## What is Middleware?

Middleware functions are functions that have access to the request object (`req`), the response object (`res`), and the next middleware function in the application's request-response cycle (usually denoted by a variable named `next`).

Middleware can:
- Execute any code.
- Make changes to the request and the response objects.
- End the request-response cycle.
- Call the next middleware function in the stack.

## The Middleware Pipeline

```mermaid
graph LR
    A[Client Request] --> B[Global Middleware<br/>Helmet, CORS, JSON parser]
    B --> C[Route-Specific Middleware<br/>Auth, Validation]
    C --> D[Controller<br/>Business Logic]
    D -.->|Throws Error| E[Error Handling Middleware]
    D --> F[Response to Client]
    E --> F
```

## 1. Global Middleware (App-level)

These run on *every* request. Mount them before defining your routes.

```typescript
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';

const app = express();

// Security headers
app.use(helmet());

// Enable CORS
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

// HTTP request logger
app.use(morgan('dev'));

// Parse incoming JSON payloads
app.use(express.json({ limit: '10kb' }));

// Parse URL-encoded payloads
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
```

## 2. Route-Specific Middleware

Run only on specific routes to enforce rules (like authentication) or modify the request.

### Authentication Middleware

```typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Extend Request type to include user
export interface AuthRequest extends Request {
  user?: { id: string; role: string };
}

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  // 1. Get token from header
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // 2. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string; role: string };
    
    // 3. Attach user to request object for downstream controllers to use
    req.user = decoded;
    
    // 4. Move to next middleware/controller
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};
```

### Role-Based Authorization (Factory Pattern)

A middleware factory is a function that returns a middleware function. Useful for passing arguments.

```typescript
export const requireRole = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    // Assumes requireAuth ran first
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }
    
    next();
  };
};

// Usage in routes:
router.delete('/:id', requireAuth, requireRole('admin', 'superadmin'), controller.deleteItem);
```

## 3. The `next()` Function

If the current middleware function does not end the request-response cycle, it **must** call `next()` to pass control to the next middleware function. Otherwise, the request will hang indefinitely, and the client will eventually time out.

- `next()`: Proceed to the next middleware.
- `next(new Error('msg'))`: Skip all normal middleware and jump straight to the Error Handling Middleware.
- `next('route')`: (Rare) Skip the remaining middleware functions in the current router and proceed to the next route.

## Interview Questions

1. **What is Express middleware?** — Functions that execute sequentially during the lifecycle of an HTTP request. They can inspect the request, modify it, reject it early (e.g., failed auth), or pass it to the next function using `next()`.

2. **What happens if you forget to call `next()` or `res.send()` in a middleware?** — The request will hang. Express will not proceed to the next function, nor will it send a response back to the client. The client connection will eventually time out.

3. **How can you pass data between middleware functions?** — By mutating the `req` object. For example, `req.user = decodedToken`. Since objects are passed by reference, the next function in the chain will have access to `req.user`.

## Checklist

- [ ] Security middleware (`helmet`, `cors`) placed at the top of the app
- [ ] Body parsers (`express.json`) configured with size limits
- [ ] Custom middleware always calls `next()` or ends the response
- [ ] Middleware used to extract repetitive logic from controllers (e.g., auth, validation)

## References
- [Express Middleware Documentation](https://expressjs.com/en/guide/using-middleware.html)


## Commands & Suggestions

### Installation
```bash
npm install helmet cors compression morgan
npm install -D @types/cors @types/compression @types/morgan
```

### Practical Suggestions
- **Order Matters:** Middleware executes in the exact order you `app.use()` it. Always put security (Helmet) and parsing (express.json) at the very top. Put 404 handlers and the Global Error Handler at the absolute bottom.
- **Don't Forget `next()`:** If a middleware doesn't send a response (`res.send`), it MUST call `next()`. If you forget, the request will hang forever until the client times out.

