# Express Validation with Zod

> Validating incoming HTTP requests using Zod for robust, type-safe data parsing.

## Why Validate at the Edge?

Never trust client input. Validating data at the very edge of your application (the route level) ensures that your controllers and services only deal with perfectly typed, guaranteed-valid data. 

If validation fails, the request should be rejected before it ever reaches your business logic.

## Why Zod?

Zod is a TypeScript-first schema declaration and validation library. It eliminates duplicated types by allowing you to infer TypeScript interfaces directly from your validation schemas.

## 1. Define the Schemas

```typescript
// schemas/user.schema.ts
import { z } from 'zod';

export const createUserSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'Name is required',
    }).min(2, 'Name must be at least 2 characters'),
    
    email: z.string({
      required_error: 'Email is required',
    }).email('Invalid email format'),
    
    password: z.string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain uppercase letter')
      .regex(/[0-9]/, 'Password must contain number'),
      
    role: z.enum(['user', 'admin']).default('user'),
  })
});

// Infer the TypeScript type from the schema!
export type CreateUserInput = z.infer<typeof createUserSchema>['body'];
```

## 2. Create the Validation Middleware

Create a generic, reusable middleware function that takes *any* Zod schema and validates the request against it.

```typescript
// middleware/validate.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';

export const validate = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // parseAsync validates and ALSO strips unknown keys (if configured)
      // We pass the entire req object so we can validate body, params, and query at once
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      
      next(); // Validation passed!
    } catch (error) {
      if (error instanceof ZodError) {
        // Format Zod errors nicely for the client
        const formattedErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: formattedErrors,
        });
      }
      
      next(error); // Should never happen with Zod, but just in case
    }
  };
};
```

## 3. Apply Validation in Routes

```typescript
// routes/user.routes.ts
import { Router } from 'express';
import { validate } from '../middleware/validate.middleware';
import { createUserSchema } from '../schemas/user.schema';
import { userController } from '../controllers/user.controller';

const router = Router();

// Validate runs BEFORE the controller
router.post('/', validate(createUserSchema), userController.createUser);

export default router;
```

## 4. Validating Query Params and URL Params

You can validate `req.query` and `req.params` in the exact same way.

```typescript
// schemas/pagination.schema.ts
export const paginationSchema = z.object({
  query: z.object({
    page: z.string().optional().transform(val => (val ? parseInt(val) : 1)),
    limit: z.string().optional().transform(val => (val ? parseInt(val) : 10)),
  })
});

// usage
router.get('/', validate(paginationSchema), userController.getUsers);
```

*Note: Query params and URL params always come in as strings. Use Zod's `.transform()` or `z.coerce.number()` to automatically convert them to integers before they reach your controller!*

## Interview Questions

1. **Why use Zod instead of Joi or express-validator?** — Zod is TypeScript-first. You define the schema once, and Zod infers the TypeScript type from it (`z.infer`). With other libraries, you often have to write the schema AND the TypeScript interface, leading to duplication and sync issues.

2. **Where should validation happen?** — At the boundary of your application (the route level). Controllers should assume the data they receive is already validated and safe.

3. **What is input sanitization/stripping?** — Removing properties from the request body that were not explicitly defined in the schema. Zod does this by default if you don't use `.passthrough()`, preventing users from sending unexpected fields (like `isAdmin: true`).

## Checklist

- [ ] Reusable validation middleware implemented
- [ ] Zod schemas defined for all incoming payloads (`POST`, `PUT`, `PATCH`)
- [ ] Zod schemas defined for query parameters and URL parameters
- [ ] Type inference (`z.infer`) used to generate DTO types instead of manually writing interfaces
- [ ] Validation occurs immediately in the route definition, before the controller

## References
- [Zod Documentation](https://zod.dev/)


## Commands & Suggestions

### Installation
```bash
npm install zod
```

### Practical Suggestions
- **Validate at the Edge:** Never let invalid data reach your business logic. Run Zod validation as a middleware *before* the request even hits your controller.
- **Strip Unknown Fields:** By default, Zod passes through extra keys it doesn't recognize. Configure your schema to `.strict()` or ensure you only use the `parsedData` returned by Zod to prevent NoSQL injection where attackers send hidden \$gt or \$ne operators.

