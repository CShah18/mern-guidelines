# Why Mongoose

> Mongoose is an ODM (Object Data Modeling) library for MongoDB and Node.js that provides schema validation, middleware, and query building.

## Purpose

Mongoose adds structure to MongoDB's schema-less nature by providing schema definitions, validation, middleware hooks, and a powerful query API. It bridges the gap between MongoDB's flexibility and application-level data integrity.

## Why It Exists

### The Problem

MongoDB is schema-less — any document structure can be inserted. This flexibility is powerful but dangerous:
- No validation at the database level
- Inconsistent data shapes across documents
- No way to enforce required fields or data types
- Relationships between collections are manual

### What Mongoose Provides

- **Schema definitions**: Define document structure with types, validation, and defaults
- **Middleware (hooks)**: Pre/post hooks for save, validate, remove operations
- **Query building**: Chainable, expressive query API
- **Population**: Auto-fill referenced documents (like SQL joins)
- **Plugins**: Extend functionality (timestamps, pagination, soft-delete)
- **Virtual properties**: Computed fields that don't persist to the database

## How It Works

```typescript
import mongoose, { Schema, Document } from 'mongoose';

interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  posts: mongoose.Types.ObjectId[];
  createdAt: Date;
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: /^[\w.-]+@[\w.-]+\.\w+$/,
  },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  posts: [{ type: Schema.Types.ObjectId, ref: 'Post' }],
}, { timestamps: true });

// Middleware — hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Virtual — full name
userSchema.virtual('displayName').get(function () {
  return `${this.name} (${this.role})`;
});

export const User = mongoose.model<IUser>('User', userSchema);
```

## When to Use Mongoose

- ✅ MongoDB projects needing schema validation
- ✅ Applications with complex business logic (middleware hooks)
- ✅ Projects needing relationship management (populate)
- ✅ Teams familiar with the Active Record pattern
- ✅ Projects requiring plugin extensibility

## When NOT to Use Mongoose

- ❌ Using a relational database (use Prisma, Sequelize, or Drizzle)
- ❌ Simple MongoDB operations where the native driver suffices
- ❌ Performance-critical applications (Mongoose adds overhead)
- ❌ Projects using Prisma with MongoDB (Prisma now supports MongoDB)

## Bad vs Good Examples

```typescript
// ❌ Bad: No validation, no typing
const user = await db.collection('users').insertOne({
  nam: 'John',          // Typo — no error!
  email: 'not-an-email', // Invalid — no error!
  age: 'twenty',        // Wrong type — no error!
});

// ✅ Good: Mongoose catches errors at save time
const user = new User({
  name: 'John',
  email: 'not-an-email', // Validation error thrown!
  password: '123',       // minlength validation error!
});
await user.save(); // Throws ValidationError
```

## Alternatives

| Library | Strength | Weakness vs Mongoose |
|---------|----------|---------------------|
| MongoDB Native Driver | Fastest, no overhead | No schema validation, no middleware |
| Prisma (MongoDB) | Type-safe, modern | Less mature MongoDB support |
| Typegoose | Decorator-based, TypeScript-first | Smaller community, depends on Mongoose |

## Interview Questions

1. **What is the difference between Mongoose and the MongoDB native driver?** — Mongoose provides schema validation, middleware, query building, and population. The native driver is a thin wrapper around MongoDB operations with no schema enforcement.

2. **Explain Mongoose middleware.** — Pre/post hooks that run before/after operations (save, validate, remove, find). Common uses: hashing passwords, logging, sending emails, cascading deletes.

3. **What is population in Mongoose?** — Automatically replacing ObjectId references with the actual documents from other collections, similar to SQL JOINs. Done with `.populate('fieldName')`.

## Checklist

- [ ] Schemas defined with proper types and validation
- [ ] Indexes created on frequently queried fields
- [ ] Middleware used for cross-cutting concerns (password hashing)
- [ ] TypeScript interfaces match schema definitions
- [ ] Connection error handling implemented
- [ ] `select: false` on sensitive fields (password)

## References

- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [Mongoose GitHub](https://github.com/Automattic/mongoose)
