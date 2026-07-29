# Prisma ORM

> Next-generation Node.js and TypeScript ORM for PostgreSQL, MySQL, and MongoDB.

## What is Prisma?

Prisma replaces traditional ORMs (like Sequelize or TypeORM) and raw SQL query builders (like Knex). It consists of three parts:
1. **Prisma Schema**: A declarative language to define your data models and relations.
2. **Prisma Client**: An auto-generated, strictly typed query builder for your app.
3. **Prisma Migrate**: An imperative database schema migration tool (for SQL databases).

## 1. The Prisma Schema (`schema.prisma`)

This file is the single source of truth for your database.

```prisma
// schema.prisma
datasource db {
  provider = "postgresql" // or "mongodb", "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String?  // Optional field
  role      Role     @default(USER)
  posts     Post[]   // 1-to-Many relation
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Post {
  id        String   @id @default(uuid())
  title     String
  published Boolean  @default(false)
  authorId  String
  author    User     @relation(fields: [authorId], references: [id]) // Foreign key
}

enum Role {
  USER
  ADMIN
}
```

## 2. Generating the Client

Whenever you change `schema.prisma`, you must run:

```bash
npx prisma generate
```

This reads your schema and generates tailored TypeScript interfaces in `node_modules/@prisma/client`. **This is why Prisma's type safety is unmatched** — you never write duplicate TypeScript interfaces for your database models.

## 3. Querying Data

```typescript
import { PrismaClient } from '@prisma/client';

// Instantiate once and export (Singleton pattern)
const prisma = new PrismaClient();
export default prisma;

// --- In your services/controllers ---

// Create
const user = await prisma.user.create({
  data: {
    email: 'john@example.com',
    name: 'John Doe',
    // Nested writes! Create a user AND their post in one transaction
    posts: {
      create: [{ title: 'My first post' }]
    }
  }
});

// Read (with typed relations!)
const usersWithPosts = await prisma.user.findMany({
  where: { role: 'USER' },
  include: { posts: true }, // Automatically joins the posts table
});

// Update
const updated = await prisma.user.update({
  where: { email: 'john@example.com' },
  data: { name: 'Johnny' }
});

// Delete
await prisma.post.deleteMany({
  where: { authorId: user.id }
});
```

## 4. Selecting Specific Fields

To avoid pulling massive amounts of data into memory, use `select`.

```typescript
const partialUsers = await prisma.user.findMany({
  select: {
    id: true,
    email: true,
    // TypeScript knows `name` and `posts` are missing from the result!
  }
});
```

## 5. Transactions

Run multiple queries as an all-or-nothing operation.

```typescript
// If either fails, both are rolled back
const [user, profile] = await prisma.$transaction([
  prisma.user.create({ data: { email: 'x@x.com' } }),
  prisma.profile.create({ data: { bio: 'Hello' } })
]);
```

## Interview Questions

1. **Why use Prisma over Sequelize or Mongoose?** — Prisma auto-generates a fully type-safe client based on a declarative schema file. You don't have to manually keep TypeScript interfaces in sync with your database models.

2. **What is the N+1 query problem, and how does Prisma handle it?** — N+1 occurs when you fetch a list of N items, then make N additional queries to fetch their relations. Prisma solves this automatically with the `include` keyword, which uses a highly optimized SQL `JOIN` or `IN` clause under the hood to fetch everything in 1 or 2 queries.

## Checklist

- [ ] `schema.prisma` is the single source of truth
- [ ] `npx prisma generate` run after schema changes
- [ ] PrismaClient instantiated as a singleton (to prevent connection limits)
- [ ] Used `select` to limit fields returned from DB
- [ ] Used `include` to fetch relations (prevent N+1 queries)

## References
- [Prisma Documentation](https://www.prisma.io/docs/)


## Commands & Suggestions

### Installation
```bash
npm install prisma --save-dev
npm install @prisma/client
npx prisma init
```

### Practical Suggestions
- **Singleton Client:** In Next.js (especially in development), hot-reloading can cause your app to create hundreds of Prisma connections, exhausting your database limit. Always instantiate Prisma in a singleton pattern attached to `globalThis`.
- **Use `prisma db push` for Prototyping:** While building a new feature, use `npx prisma db push` instead of `prisma migrate dev` to quickly iterate on the schema without cluttering your migrations folder.

