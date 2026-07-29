# Indexing & Database Performance

> Making queries fast, preventing timeouts, and understanding how databases retrieve data.

## The Problem: Full Table Scans

Imagine a library with 100,000 books scattered randomly on the floor. If you want a book by "George Orwell", you must check every single book. This is a **Full Table Scan** (or Collection Scan in MongoDB). It is O(N) complexity. As data grows, the query gets slower.

## The Solution: Indexes

An index is like a library's card catalog. It's a separate data structure (usually a B-Tree) that keeps specific columns sorted. Finding a book in an alphabetized catalog is O(log N). It's incredibly fast, even with millions of records.

### 1. Single Field Index

If you frequently search users by email:

```prisma
// Prisma (SQL)
model User {
  id    String @id @default(uuid())
  email String @unique // @unique automatically creates an index!
  name  String
}
```

```javascript
// Mongoose (MongoDB)
const userSchema = new Schema({
  email: { type: String, unique: true, index: true },
  name: String
});
```

### 2. Compound Index

If you frequently search by multiple fields *together*: e.g., "Find active users in New York".

```prisma
// Prisma
model User {
  id     String
  status String
  city   String
  
  @@index([status, city]) // Compound index
}
```

**Rule of Thumb for Compound Indexes (ESR Rule):**
1. **E**quality: Fields you match exactly (`status = 'active'`) come first.
2. **S**ort: Fields you use to sort (`ORDER BY created_at`) come next.
3. **R**ange: Fields you filter by range (`age > 18`) come last.

## The Cost of Indexes

You cannot index every column.
1. **Slower Writes**: Every time you insert, update, or delete a document, the database must also update the index structure.
2. **Storage Space**: Indexes consume RAM and disk space.

**Only index fields that are frequently used in `WHERE`/`match`, `ORDER BY`/`sort`, or `JOIN` operations.**

## Identifying Slow Queries (EXPLAIN)

Never guess why a query is slow. Ask the database.

### MongoDB `explain()`

```javascript
// Append .explain("executionStats") to any query
db.users.find({ age: { $gt: 30 } }).explain("executionStats")
```
Look for:
- `totalDocsExamined`: Should be close to `nReturned`. If `nReturned` is 10 but `totalDocsExamined` is 100,000, you have a missing index (Collection Scan).

### PostgreSQL `EXPLAIN ANALYZE`

```sql
EXPLAIN ANALYZE SELECT * FROM users WHERE age > 30;
```
Look for:
- `Seq Scan on users` (Sequential Scan = Full Table Scan). This means no index was used.
- `Index Scan using idx_users_age` (Good).

## The N+1 Query Problem

This is the most common performance killer in Node.js applications using ORMs.

### The Problem

```typescript
// ❌ BAD: Executes 101 queries!
// 1 query to get 100 users
const users = await prisma.user.findMany({ take: 100 });

// 100 queries to get their posts (inside a loop)
for (const user of users) {
  const posts = await prisma.post.findMany({ where: { authorId: user.id } });
}
```

### The Solution

Use your ORM's native relation fetching mechanisms (`include` in Prisma, `.populate()` in Mongoose). This executes 1 or 2 queries total.

```typescript
// ✅ GOOD: Executes 1 query with a JOIN
const users = await prisma.user.findMany({
  take: 100,
  include: { posts: true }
});
```

## Interview Questions

1. **What is an index in a database and how does it work?** — An index is a secondary data structure (usually a B-Tree) that stores a sorted copy of specific columns along with pointers to the actual data rows. It turns O(N) full table scans into O(log N) lookups, drastically speeding up read queries at the cost of slightly slower writes and increased storage space.

2. **What is the N+1 query problem?** — When fetching a list of parent entities (1 query) and then looping through them to fetch their related child entities (N queries), resulting in N+1 total queries. It is solved by using eager loading (`JOIN`, `include`, or `populate`) to fetch all related data in a single query.

3. **How do you determine if a query is slow?** — By using the `EXPLAIN` or `EXPLAIN ANALYZE` command in SQL (or `.explain()` in MongoDB) to view the query execution plan. This reveals whether the database used an Index Scan or fell back to a Sequential/Collection Scan.

## Checklist

- [ ] Foreign keys / Reference fields are indexed
- [ ] Fields used frequently in filtering/sorting are indexed
- [ ] Compound indexes follow the ESR (Equality, Sort, Range) rule
- [ ] No queries executed inside `for` or `map` loops (prevent N+1)
- [ ] Slow queries profiled using `EXPLAIN ANALYZE`

## References
- [Use Indexes to Sort Query Results (MongoDB)](https://www.mongodb.com/docs/manual/tutorial/sort-results-with-indexes/)
- [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html)
