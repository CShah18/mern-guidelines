# Routing & Controllers

> Structuring Express applications for scalability by separating routing from business logic.

## The Problem with "Fat Routes"

When you put all your logic inside the route definition, the file becomes massive, hard to read, and impossible to test without spinning up a full HTTP server.

```javascript
// ❌ BAD: Fat Route
app.post('/api/users', async (req, res) => {
  try {
    // 1. Validation logic
    if (!req.body.email || !req.body.name) {
      return res.status(400).json({ error: 'Missing fields' });
    }
    
    // 2. Database logic
    const existingUser = await db.users.findOne({ email: req.body.email });
    if (existingUser) {
      return res.status(409).json({ error: 'Email in use' });
    }
    
    // 3. More DB logic
    const user = await db.users.create({ ...req.body });
    
    // 4. External service logic
    await emailService.sendWelcome(user.email);
    
    // 5. Response logic
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});
```

## The Solution: Separation of Concerns

Separate your application into three layers:
1. **Routes**: Define the HTTP method, URL, and middleware pipeline.
2. **Controllers**: Extract request data, pass to service, and format the HTTP response.
3. **Services**: Pure business logic and database interactions (independent of HTTP).

### 1. Routes (The Map)

```typescript
// routes/user.routes.ts
import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createUserSchema } from '../schemas/user.schema';

const router = Router();
const userController = new UserController();

// Clean, readable, declarative
router.post(
  '/',
  requireAuth,
  validateBody(createUserSchema),
  userController.createUser
);

router.get('/:id', userController.getUser);

export default router;
```

### 2. Controllers (The Traffic Cop)

```typescript
// controllers/user.controller.ts
import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';

export class UserController {
  private userService = new UserService();

  // Note: Using arrow functions preserves `this` binding when passed to Express router
  createUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      // 1. Extract data from Request
      const userData = req.body;
      
      // 2. Pass to Service
      const user = await this.userService.createUser(userData);
      
      // 3. Format Response
      res.status(201).json({ success: true, data: user });
    } catch (error) {
      // Pass to global error handler
      next(error); 
    }
  };
}
```

### 3. Services (The Brains)

```typescript
// services/user.service.ts
import prisma from '../lib/prisma';
import { AppError } from '../utils/AppError';

export class UserService {
  async createUser(data: CreateUserDTO) {
    // 1. Check if user exists
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new AppError('Email already in use', 409); // Throws an error, doesn't know about HTTP!
    }

    // 2. Create user
    const user = await prisma.user.create({ data });
    
    // 3. Trigger events (email, etc.)
    
    return user;
  }
}
```

## Registering Routes in `app.ts`

Group routes by feature and mount them on a base path.

```typescript
// app.ts
import express from 'express';
import userRoutes from './routes/user.routes';
import productRoutes from './routes/product.routes';

const app = express();

app.use(express.json());

// Mount route files
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/products', productRoutes);

export default app;
```

## Interview Questions

1. **Why separate controllers from services?** — Controllers are tied to the HTTP layer (Request/Response objects). Services contain pure business logic. If you separate them, you can call the same service from an Express route, a cron job, a CLI tool, or a WebSockets event without faking HTTP Request objects. It makes the code highly testable.

2. **What happens if you don't bind `this` in a controller class method?** — If you pass `userController.createUser` to the router, Express calls it as a standard function, losing the `this` context. When it tries to call `this.userService`, it will throw a `TypeError: Cannot read properties of undefined`. Using arrow functions for class methods solves this.

## Checklist

- [ ] Routes only define path, middleware, and controller method
- [ ] Controllers handle HTTP req/res and pass data to services
- [ ] Services handle business logic and database queries
- [ ] `this` context is preserved in controller methods (via arrow functions or `.bind()`)
- [ ] Routes are mounted with API versioning (`/api/v1/...`)

## References
- [Express Routing](https://expressjs.com/en/guide/routing.html)
- [Node.js Best Practices: Structure by Components](https://github.com/goldbergyoni/nodebestpractices#1-project-structure-practices)


## Commands & Suggestions

### Practical Suggestions
- **Keep Controllers Thin:** A controller should only do three things: 
  1. Extract data from `req` (params, body, query).
  2. Call a Service function (passing the extracted data, NOT the `req` object).
  3. Send the HTTP response (`res.status(200).json(...)`).
- **Use Router Instances:** Never attach all routes directly to the main `app` object. Use `const router = express.Router()` in feature folders, and then mount them in `app.ts` with `app.use('/api/v1/users', userRoutes)`.

