# Why MongoDB

> MongoDB is a document-oriented NoSQL database that stores data in flexible, JSON-like documents rather than traditional rows and columns.

## Purpose

MongoDB provides a schema-flexible database for applications with evolving data models, high write throughput, and horizontal scalability requirements. It's the "M" in MERN.

## Why It Exists

### The Problem Before MongoDB (2009)

1. **Rigid schemas**: Relational databases require predefined schemas — every column defined before inserting data
2. **Impedance mismatch**: Object-oriented code mapped poorly to relational tables (ORM complexity)
3. **Horizontal scaling difficulty**: SQL databases scale vertically (bigger server) but struggle to scale horizontally (more servers)
4. **Schema migrations are painful**: Adding a column to a table with 100M rows locks the table

### What MongoDB Introduced

- **Document model**: Store data as JSON-like documents (BSON)
- **Dynamic schemas**: Fields can vary from document to document
- **Horizontal scaling**: Built-in sharding for distributing data across servers
- **Developer-friendly**: Data structure matches application objects
- **Rich queries**: Powerful query language, aggregation pipeline, full-text search

## Problems It Solves

| Problem | How MongoDB Solves It |
|---------|----------------------|
| Schema rigidity | Schema-less documents, evolve without migrations |
| Object-relational mismatch | Documents map directly to application objects |
| Horizontal scaling | Built-in sharding and replica sets |
| Complex joins killing performance | Embed related data in a single document |
| Schema migrations | Add/remove fields without downtime |
| Variable/sparse data | Each document can have different fields |

## How It Works

### Document Model

```javascript
// A MongoDB document — looks like a JavaScript object
{
  _id: ObjectId("507f1f77bcf86cd799439011"),
  name: "John Doe",
  email: "john@example.com",
  profile: {
    bio: "Full-stack developer",
    avatar: "https://example.com/avatar.jpg",
    social: {
      github: "johndoe",
      twitter: "@johndoe"
    }
  },
  skills: ["React", "Node.js", "MongoDB"],
  posts: [
    { title: "My First Post", likes: 42, createdAt: ISODate("2024-01-15") },
    { title: "Learning MongoDB", likes: 128, createdAt: ISODate("2024-02-20") }
  ],
  createdAt: ISODate("2024-01-01"),
  updatedAt: ISODate("2024-03-15")
}
```

### Relational vs Document Model

```mermaid
graph TB
    subgraph "Relational (SQL)"
        A[users table] --- B[profiles table]
        A --- C[posts table]
        C --- D[comments table]
        A --- E[user_skills table]
        E --- F[skills table]
    end

    subgraph "Document (MongoDB)"
        G["users collection
        {
          name, email,
          profile: {...},
          skills: [...],
          posts: [...]
        }"]
    end
```

## When to Use MongoDB

- ✅ Rapid prototyping and startups (schema evolves frequently)
- ✅ Content management systems (variable content structures)
- ✅ Real-time analytics and logging
- ✅ IoT data (high write throughput, variable schemas)
- ✅ Product catalogs (different products have different attributes)
- ✅ User profiles with varying fields
- ✅ Event-driven architectures (event store)
- ✅ Geospatial applications (built-in geo queries)

## When NOT to Use MongoDB

- ❌ Complex transactions across multiple collections (use PostgreSQL)
- ❌ Highly relational data with many joins (use PostgreSQL)
- ❌ Financial systems requiring ACID guarantees (use PostgreSQL)
- ❌ Strict schema enforcement is critical
- ❌ Complex reporting and ad-hoc queries on relational data
- ❌ When data relationships are the primary concern

## Alternatives & Trade-offs

| Database | Strength | Weakness vs MongoDB |
|----------|----------|-------------------|
| PostgreSQL | ACID, complex queries, strong typing | Rigid schema, harder to scale horizontally |
| MySQL | Simple, widely supported, battle-tested | Less flexible schema, limited JSON support |
| DynamoDB | Fully managed, massive scale | Vendor lock-in (AWS), limited query patterns |
| CouchDB | Built-in replication, offline-first | Slower, smaller community |
| Cassandra | Write-heavy, distributed | Complex, no ad-hoc queries |
| Firebase Firestore | Real-time sync, serverless | Vendor lock-in (Google), limited queries |

### MongoDB Trade-offs

| Advantage | Cost |
|-----------|------|
| Flexible schema | Can lead to inconsistent data without discipline |
| Fast reads (embedded docs) | Data duplication if not designed carefully |
| Horizontal scaling | More complex operations setup |
| Developer-friendly | Easy to misuse (no schema = no validation by default) |
| Rich query language | Not as powerful as SQL for complex joins |

## Bad vs Good Examples

### ❌ Bad: Using MongoDB like a relational database

```javascript
// Anti-pattern: Over-normalizing in MongoDB
// Users collection
{ _id: "user1", name: "John" }

// Addresses collection (separate)
{ _id: "addr1", userId: "user1", street: "123 Main St" }

// Orders collection
{ _id: "order1", userId: "user1", items: ["item1", "item2"] }

// Items collection
{ _id: "item1", name: "Widget", price: 9.99 }

// Now you need 4 queries to display a user's order page 😩
```

### ✅ Good: Embedding related data

```javascript
// User document with embedded data
{
  _id: "user1",
  name: "John",
  addresses: [
    { type: "home", street: "123 Main St", city: "Seattle" },
    { type: "work", street: "456 Corp Ave", city: "Seattle" }
  ],
  recentOrders: [
    {
      orderId: "order1",
      items: [
        { name: "Widget", price: 9.99, quantity: 2 },
        { name: "Gadget", price: 24.99, quantity: 1 }
      ],
      total: 44.97,
      status: "delivered"
    }
  ]
}
// Single query to display the user profile page ✅
```

### Data Modeling Decision Tree

```mermaid
flowchart TD
    A[Relationship Type?] --> B{One-to-Few?}
    B -->|Yes| C[Embed in parent document]
    A --> D{One-to-Many?}
    D -->|Data accessed together?| E[Embed]
    D -->|Data accessed independently?| F[Reference with ObjectId]
    A --> G{Many-to-Many?}
    G -->|Yes| H[Reference with arrays of ObjectIds]
    A --> I{One-to-Squillions?}
    I -->|Yes| J[Reference from child to parent]
```

## Production Examples

| Company | Use Case |
|---------|----------|
| Meta | Messaging infrastructure |
| eBay | Product catalog search |
| Adobe | Creative Cloud data |
| SAP | IoT data management |
| Cisco | Network management data |
| Forbes | Content management |

## Performance Considerations

- **Indexes**: Create indexes for frequently queried fields — without them, MongoDB scans every document
- **Embedding vs Referencing**: Embed data accessed together, reference data accessed independently
- **Document size limit**: 16MB per document — don't store files in documents
- **Aggregation pipeline**: More efficient than multiple queries for complex data transformations
- **Connection pooling**: Reuse connections, don't create new ones per request
- **Read replicas**: Scale reads by routing to secondary nodes

```javascript
// Create indexes for common queries
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ "profile.skills": 1 });
db.orders.createIndex({ userId: 1, createdAt: -1 });

// Compound index for range queries
db.products.createIndex({ category: 1, price: 1 });
```

## Security Considerations

- **Enable authentication**: Never run MongoDB without auth in production
- **Use connection strings with credentials**: `mongodb+srv://user:pass@cluster.mongodb.net/db`
- **Network isolation**: Use VPC/firewall rules to restrict database access
- **Encrypt at rest**: Enable encryption for stored data
- **Encrypt in transit**: Use TLS/SSL connections
- **Field-level encryption**: For highly sensitive data (SSN, credit cards)
- **Avoid NoSQL injection**: Use parameterized queries, validate input

```javascript
// ❌ NoSQL Injection Vulnerability
app.post('/login', async (req, res) => {
  const user = await User.findOne({
    email: req.body.email,
    password: req.body.password  // If password = { $gt: "" }, bypasses auth!
  });
});

// ✅ Safe: Validate input types
import { z } from 'zod';
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

app.post('/login', async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email });
  const isValid = await bcrypt.compare(password, user.passwordHash);
});
```

## Debugging Tips

- **Slow queries?** Enable profiler: `db.setProfilingLevel(2)`, check `db.system.profile`
- **Missing data?** Check write concern — default may not guarantee writes to disk
- **Connection issues?** Check connection string, network/firewall rules, connection pool size
- **Large documents?** Use `$project` in aggregation to return only needed fields
- **Explain queries**: `db.collection.find(query).explain("executionStats")`

## FAQ

### When should I use MongoDB vs PostgreSQL?

Use **MongoDB** for flexible schemas, rapid prototyping, and document-oriented data. Use **PostgreSQL** for relational data, complex transactions, and strict data integrity. See [SQL vs NoSQL](../07-database/sql-vs-nosql.md).

### Is MongoDB ACID compliant?

Yes, since MongoDB 4.0 (single-document ACID has always been supported). Multi-document ACID transactions are supported but slower than single-document operations. Design your schema to minimize multi-document transactions.

### Should I use MongoDB Atlas or self-host?

Use **MongoDB Atlas** (managed cloud) for most projects. Self-host only if you have specific compliance requirements or a dedicated DevOps team.

## Interview Questions

1. **Explain the difference between embedding and referencing in MongoDB.**
   - Embedding stores related data within a single document (fast reads, atomic updates). Referencing stores an ObjectId linking to another document (reduces duplication, better for large/independent data).

2. **What is the aggregation pipeline?**
   - A series of stages that process documents: `$match` (filter), `$group` (aggregate), `$sort`, `$project` (reshape), `$lookup` (join), `$unwind` (flatten arrays). More powerful and efficient than multiple queries.

3. **How does MongoDB handle transactions?**
   - Single-document operations are atomic by default. Multi-document transactions (since v4.0) use sessions and provide ACID guarantees across multiple documents/collections.

4. **What are replica sets and sharding?**
   - Replica sets: Multiple copies of data for high availability and read scaling. Sharding: Distributing data across multiple servers for horizontal write scaling.

5. **How would you handle a many-to-many relationship in MongoDB?**
   - Store arrays of references (ObjectIds) in both documents, or embed the smaller side. Use `$lookup` for joins when needed.

## Checklist

- [ ] Authentication enabled in production
- [ ] Connection string uses TLS/SSL
- [ ] Indexes created for all query patterns
- [ ] Schema validation rules defined
- [ ] Data modeling follows embed/reference guidelines
- [ ] Connection pooling configured
- [ ] Backup strategy in place
- [ ] Monitoring enabled (MongoDB Atlas or Prometheus)
- [ ] Input validation prevents NoSQL injection
- [ ] Document size kept well under 16MB limit

## References

- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [MongoDB University](https://university.mongodb.com/)
- [MongoDB Data Modeling](https://www.mongodb.com/docs/manual/data-modeling/)
