# Mongoose

> Elegant MongoDB object modeling for Node.js.

## What is Mongoose?

MongoDB is schemaless. Mongoose provides a schema-based solution to model your application data, enforcing structure, type casting, validation, and business logic before data hits the database.

## 1. Schemas & Models (with TypeScript)

Unlike Prisma, you must manually define both the TypeScript interface and the Mongoose Schema.

```typescript
// models/User.ts
import mongoose, { Schema, Document } from 'mongoose';

// 1. Define the TypeScript Interface
export interface IUser extends Document {
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: Date;
  // Optional method signature
  comparePassword(candidate: string): Promise<boolean>;
}

// 2. Define the Mongoose Schema
const userSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email'] // Regex validation
  },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, { 
  timestamps: true // Automatically adds createdAt and updatedAt
});

// 3. Create the Model
export const User = mongoose.model<IUser>('User', userSchema);
```

## 2. Querying Data

```typescript
import { User } from '../models/User';

// Create
const user = await User.create({ name: 'John', email: 'john@example.com' });

// Read
const users = await User.find({ role: 'user' })
  .select('name email') // Only return these fields
  .sort('-createdAt')   // Sort descending
  .limit(10);           // Pagination

const singleUser = await User.findById('60f7...').exec();

// Update
const updated = await User.findByIdAndUpdate(
  id, 
  { name: 'Johnny' }, 
  { new: true, runValidators: true } // Crucial options!
);

// Delete
await User.findByIdAndDelete(id);
```

## 3. Relationships (Population)

MongoDB doesn't have SQL JOINs. Mongoose simulates them using `.populate()`, which runs a second query under the hood to fetch the related documents.

```typescript
// Post Schema referencing a User
const postSchema = new Schema({
  title: String,
  author: { type: Schema.Types.ObjectId, ref: 'User' } // Reference!
});
const Post = mongoose.model('Post', postSchema);

// Query and Populate
const posts = await Post.find()
  .populate('author', 'name email') // Fetch the author object, but only name and email
  .exec();

// Output:
// [{ title: "Hello", author: { _id: "...", name: "John", email: "..." } }]
```

## 4. Middleware (Pre/Post Hooks)

Mongoose lets you intercept queries. Useful for hashing passwords before saving, or cascading deletes.

```typescript
// Hash password before saving
userSchema.pre('save', async function(next) {
  // `this` refers to the document being saved
  if (!this.isModified('password')) return next();
  
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Cascade delete: when user is deleted, delete their posts
userSchema.pre('findOneAndDelete', async function(next) {
  // `this` refers to the query, not the document
  const userId = this.getQuery()._id;
  await mongoose.model('Post').deleteMany({ author: userId });
  next();
});
```

## 5. Virtuals

Fields that don't exist in the database but are computed on the fly.

```typescript
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Ensure virtuals are included when converting to JSON (e.g. res.json)
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });
```

## Interview Questions

1. **What is the difference between `find` and `findOne`?** — `find` returns an array of documents (or an empty array). `findOne` returns a single document (or `null`).

2. **Why do you need `{ new: true }` in `findByIdAndUpdate`?** — By default, Mongoose returns the document *as it was before the update*. Passing `new: true` tells it to return the updated document.

3. **What does `.exec()` do?** — Mongoose queries are not true Promises (they are "thenables"). Calling `.exec()` executes the query and returns a fully-fledged Promise, which provides better stack traces if an error occurs.

## Checklist

- [ ] Schemas enforce types, required fields, and unique constraints
- [ ] TypeScript Interfaces mirror the Schema structure
- [ ] `runValidators: true` used on update operations
- [ ] `.exec()` appended to all queries
- [ ] Unbounded array references (e.g. putting thousands of ObjectIds in one document) avoided

## References
- [Mongoose Documentation](https://mongoosejs.com/docs/guide.html)


## Commands & Suggestions

### Installation
```bash
npm install mongoose
npm install -D @types/mongoose
```

### Practical Suggestions
- **Lean Queries:** If you are only reading data to send to the client (and don't need to call `.save()`), always append `.lean()` to your Mongoose queries. It returns plain JS objects instead of heavy Mongoose documents, speeding up execution by up to 3x.
- **Select Specific Fields:** Don't pull massive documents if you only need a few fields. Use `.select('title createdAt')` to save memory and database bandwidth.

