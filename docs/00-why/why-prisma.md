# Why Prisma

> Prisma is a next-generation TypeScript ORM that provides type-safe database access, auto-generated queries, and visual database management.

## Purpose

Prisma eliminates the impedance mismatch between TypeScript code and database queries by generating a fully type-safe client from your schema. It catches database errors at compile time, not runtime.

## Why It Exists

### The Problem

1. **Raw SQL is error-prone**: Typos in column names, wrong types, missing joins — all discovered at runtime
2. **Traditional ORMs are leaky**: Sequelize/TypeORM generate unpredictable SQL, have complex APIs
3. **Schema and types drift**: Database schema changes don't automatically update TypeScript types
4. **Migration pain**: Schema changes require manual, error-prone migration scripts

### What Prisma Provides

- **Type-safe client**: Auto-generated TypeScript types from your schema
- **Declarative schema**: Single source of truth for your data model
- **Auto-migrations**: `prisma migrate dev` generates SQL migrations
- **Prisma Studio**: Visual database browser
- **Query optimization**: Generates efficient SQL, prevents N+1 queries

## How It Works

```prisma
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  posts     Post[]
  createdAt DateTime @default(now())
}

model Post {
  id        String   @id @default(uuid())
  title     String
  content   String?
  published Boolean  @default(false)
  author    User     @relation(fields: [authorId], references: [id])
  authorId  String
}
```

```typescript
// Fully type-safe queries
const user = await prisma.user.findUnique({
  where: { email: 'john@example.com' },
  include: { posts: { where: { published: true } } },
});
// user is typed as: User & { posts: Post[] } | null
// Autocomplete works for every field ✅
```

## When to Use Prisma

- ✅ TypeScript projects needing type-safe database access
- ✅ PostgreSQL, MySQL, SQLite, SQL Server, or MongoDB projects
- ✅ Teams that value developer experience and type safety
- ✅ Projects with complex relational data models
- ✅ Greenfield projects where you control the schema

## When NOT to Use Prisma

- ❌ Complex raw SQL is required frequently (Prisma's raw SQL support exists but loses type safety)
- ❌ Legacy databases with unconventional schemas
- ❌ Performance-critical applications needing fine-grained query control
- ❌ NoSQL-heavy applications (Prisma's MongoDB support is less mature)
- ❌ Teams that prefer SQL-first workflows (consider Drizzle or Kysely)

## Alternatives

| ORM/Query Builder | Strength | Weakness vs Prisma |
|-------------------|----------|-------------------|
| Drizzle ORM | SQL-like syntax, lighter, faster | Less mature, fewer features |
| Sequelize | Battle-tested, full-featured | Weaker TypeScript support, verbose |
| TypeORM | Decorator-based, familiar to Java/C# devs | Maintenance concerns, complex |
| Knex.js | Query builder, maximum SQL control | No auto-generated types |
| Kysely | Type-safe query builder | No schema management, no migrations |

## Interview Questions

1. **What is Prisma and how is it different from Sequelize?** — Prisma generates a type-safe client from a declarative schema file, providing autocomplete and compile-time error checking. Sequelize uses a JavaScript/TypeScript API with weaker type inference.

2. **How does Prisma handle migrations?** — `prisma migrate dev` compares the schema file to the database, generates SQL migration files, and applies them. Migration history is tracked in a `_prisma_migrations` table.

3. **What is the N+1 problem and how does Prisma address it?** — N+1 occurs when fetching a list then querying each item's relations separately. Prisma's `include` and `select` generate optimized JOIN queries to fetch related data in a single query.

## Checklist

- [ ] Schema defined in `prisma/schema.prisma`
- [ ] `DATABASE_URL` in environment variables
- [ ] Migrations generated and committed to Git
- [ ] Prisma Client generated (`npx prisma generate`)
- [ ] Seed script for development data
- [ ] Connection pooling configured for production

## References

- [Prisma Documentation](https://www.prisma.io/docs)
- [Prisma GitHub](https://github.com/prisma/prisma)
