# TypeScript with Node.js

> Configuring and typing Express applications, middleware, and backend patterns.

## Setup

```bash
npm install typescript tsx @types/node @types/express -D
npx tsc --init
```

## Express with TypeScript

```typescript
import express, { Request, Response, NextFunction } from 'express';

// Typed request with body, params, and query
interface CreateUserBody {
  name: string;
  email: string;
}

interface UserParams {
  id: string;
}

interface PaginationQuery {
  page?: string;
  limit?: string;
}

app.post('/users', async (req: Request<{}, {}, CreateUserBody>, res: Response) => {
  const { name, email } = req.body; // Typed!
  const user = await UserService.create({ name, email });
  res.status(201).json(user);
});

app.get('/users/:id', async (req: Request<UserParams>, res: Response) => {
  const { id } = req.params; // Typed as string
  const user = await UserService.findById(id);
  res.json(user);
});

app.get('/users', async (req: Request<{}, {}, {}, PaginationQuery>, res: Response) => {
  const page = parseInt(req.query.page ?? '1');
  const limit = parseInt(req.query.limit ?? '10');
  const users = await UserService.findAll({ page, limit });
  res.json(users);
});
```

## Typed Middleware

```typescript
// Auth middleware that adds user to request
interface AuthRequest extends Request {
  user?: { id: string; email: string; role: string };
}

function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Typed error handler
interface AppError extends Error {
  statusCode: number;
  errorCode: string;
}

function errorHandler(err: AppError, req: Request, res: Response, next: NextFunction) {
  res.status(err.statusCode || 500).json({
    error: err.message,
    code: err.errorCode || 'INTERNAL_ERROR',
  });
}
```

## Environment Variables

```typescript
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  REDIS_URL: z.string().url().optional(),
});

export type Env = z.infer<typeof envSchema>;
export const env: Env = envSchema.parse(process.env);
```

## Typed Service Layer

```typescript
interface UserService {
  findById(id: string): Promise<User | null>;
  findAll(options: PaginationOptions): Promise<PaginatedResult<User>>;
  create(data: CreateUserDTO): Promise<User>;
  update(id: string, data: UpdateUserDTO): Promise<User>;
  delete(id: string): Promise<void>;
}

interface PaginatedResult<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

interface PaginationOptions {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
```

## Checklist

- [ ] TypeScript configured with `strict: true`
- [ ] Express request types used (Request<Params, ResBody, ReqBody, Query>)
- [ ] Environment variables validated with Zod
- [ ] Custom middleware properly typed
- [ ] Service interfaces defined
- [ ] Error types with status codes

## References

- [TypeScript Node Starter](https://github.com/microsoft/TypeScript-Node-Starter)
- [Express TypeScript Guide](https://expressjs.com/en/guide/using-typescript.html)
