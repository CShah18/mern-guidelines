# MongoDB vs SQL (PostgreSQL)

> Choosing the right database paradigm for your Node.js application.

The "M" in MERN stands for MongoDB, but modern full-stack development often uses PostgreSQL (PERN stack). Understand when to use which.

## Quick Comparison

| Feature | PostgreSQL (SQL/Relational) | MongoDB (NoSQL/Document) |
|---------|-----------------------------|--------------------------|
| Structure | Tables, Rows, Columns | Collections, Documents |
| Schema | Rigid, predefined | Flexible, dynamic |
| Relationships | Foreign Keys, JOINs | References, Embedding |
| Scaling | Vertical (mostly) | Horizontal (Sharding) |
| Transactions | ACID by default | Multi-document ACID (slower) |
| Query Language | SQL | MongoDB Query Language (JSON) |

---

## When to use PostgreSQL (SQL)

**Use SQL when your data is highly structured and relationships are complex.**

### 1. Complex Relationships (E-commerce, Social Networks)
If your app constantly asks questions like "Get all users who bought product X in category Y", SQL's `JOIN` operations are highly optimized for this.

```sql
SELECT users.name, products.title 
FROM users
JOIN orders ON users.id = orders.user_id
JOIN products ON orders.product_id = products.id
WHERE products.category = 'Electronics';
```

### 2. Strict Data Integrity (Financial, Healthcare)
SQL enforces schema at the database level. It's impossible to insert an order for a user ID that doesn't exist (Foreign Key Constraint).

### 3. ACID Transactions
If transferring money requires debiting account A and crediting account B, SQL ensures either *both* happen, or *neither* happens.

---

## When to use MongoDB (NoSQL)

**Use MongoDB when your data structure is fluid, nested, or rapidly changing.**

### 1. Rapid Prototyping & Fluid Schemas
If you don't know exactly what your data model will look like, MongoDB lets you add new fields without running migrations.

```javascript
// Valid in MongoDB (documents in same collection can differ)
db.users.insertOne({ name: "John", age: 30 });
db.users.insertOne({ name: "Jane", age: 25, preferences: { theme: "dark" }, tags: ["vip"] });
```

### 2. Data is Accessed Together (Embedding)
If a user's profile and their addresses are always loaded together, embedding them in one document is faster than joining two tables.

```json
{
  "_id": "user123",
  "name": "John",
  "addresses": [
    { "type": "home", "city": "NY" },
    { "type": "work", "city": "SF" }
  ]
}
```

### 3. Catalog/Content Management (CMS)
Products with wildly different attributes (e.g., a TV has "screen_size", a shirt has "size" and "color") fit perfectly into document databases. In SQL, this requires complex Entity-Attribute-Value (EAV) tables or JSON columns.

---

## The Modern Compromise

Most modern applications have mixed needs. 

**PostgreSQL now has excellent JSONB support.** You can get the strictness of SQL for core tables (Users, Orders) and the flexibility of NoSQL for dynamic data (Settings, Product Attributes) in the *same database*.

```sql
-- PostgreSQL JSONB example
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  preferences JSONB -- Flexible document storage!
);

-- Querying inside the JSON
SELECT * FROM users WHERE preferences->>'theme' = 'dark';
```

For this reason, **PostgreSQL is often the safest default choice in 2025 unless you have a specific reason to choose MongoDB.**

## Interview Questions

1. **When would you choose NoSQL over SQL?** — When dealing with unstructured or rapidly changing data, when heavy horizontal scaling is required across many servers, or when data is naturally grouped as hierarchical documents that are read/written together.

2. **What is a JOIN, and how does MongoDB handle it?** — A JOIN in SQL combines rows from two or more tables based on a related column. MongoDB doesn't have traditional JOINs; instead, it relies on data embedding (storing related data in the same document) or the `$lookup` aggregation pipeline operator to link collections.

3. **What does ACID stand for?** — Atomicity (all or nothing), Consistency (valid state transitions), Isolation (concurrent transactions don't interfere), Durability (committed data is saved permanently).

## Checklist

- [ ] Evaluated data relationships before choosing DB
- [ ] Evaluated data structure stability before choosing DB
- [ ] If MongoDB: decided between Embedding vs Referencing
- [ ] If SQL: defined clear schemas and foreign keys

## References
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [MongoDB Documentation](https://www.mongodb.com/docs/)
