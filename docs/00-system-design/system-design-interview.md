# System Design Interview Guide

> A structured approach to system design interviews for MERN stack developers.

## Purpose

System design interviews test your ability to design scalable, reliable systems. This guide provides a framework for approaching any system design question.

---

## The Framework (RESHADED)

Use this 8-step approach for every system design interview:

### 1. **R**equirements Clarification (5 min)

```markdown
- What is the core feature? (e.g., "Users can post and view tweets")
- Who are the users? Scale? (10K users? 10M users?)
- Read-heavy or write-heavy?
- What are the non-functional requirements? (latency, availability, consistency)
- Any specific constraints? (budget, technology, region)
```

### 2. **E**stimations (3 min)

```markdown
- Daily Active Users (DAU): 10M
- Requests per second: 10M / 86400 ≈ 115 RPS (average), 500 RPS (peak)
- Storage: 1KB per record × 10M records/day = 10GB/day
- Bandwidth: 500 RPS × 1KB = 500KB/s
```

### 3. **S**ystem Interface (API Design) (5 min)

```typescript
// Define the core API endpoints
POST /api/posts          - Create a post
GET  /api/feed           - Get user's feed
GET  /api/posts/:id      - Get a specific post
POST /api/posts/:id/like - Like a post
GET  /api/users/:id      - Get user profile
```

### 4. **H**igh-Level Design (10 min)

```mermaid
graph LR
    A[Client] --> B[Load Balancer]
    B --> C[API Servers]
    C --> D[(Primary DB)]
    C --> E[(Cache - Redis)]
    D --> F[(Read Replicas)]
    C --> G[Object Storage<br/>Images/Videos]
    G --> H[CDN]
```

### 5. **A**ctual Data Model (5 min)

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY,
  username VARCHAR(50) UNIQUE,
  email VARCHAR(255) UNIQUE,
  created_at TIMESTAMPTZ
);

-- Posts
CREATE TABLE posts (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  content TEXT,
  media_url VARCHAR(500),
  created_at TIMESTAMPTZ
);

-- Index for feed queries
CREATE INDEX idx_posts_user_created ON posts(user_id, created_at DESC);
```

### 6. **D**etailed Component Design (10 min)

Deep dive into 2-3 critical components:
- How does the feed generation work?
- How is caching implemented?
- How are images uploaded and served?

### 7. **E**dge Cases & Bottlenecks (5 min)

- What happens if the database goes down?
- How do you handle a celebrity posting (thundering herd)?
- What about spam and abuse?
- How do you handle network partitions?

### 8. **D**iscuss Trade-offs (2 min)

- Consistency vs Availability (CAP theorem)
- Latency vs Accuracy
- Cost vs Performance

---

## Common System Design Questions

| Question | Key Concepts |
|----------|-------------|
| Design Twitter/X | Feed generation, fan-out, caching |
| Design URL Shortener | Hashing, base62 encoding, read-heavy |
| Design Chat System | WebSockets, message queues, presence |
| Design E-commerce | Inventory management, payment processing |
| Design File Storage (Dropbox) | Chunking, deduplication, sync |
| Design Notification System | Push vs Pull, queues, priorities |
| Design Rate Limiter | Token bucket, sliding window, Redis |

---

## MERN-Specific System Design Example: E-commerce

```mermaid
graph TB
    subgraph "Frontend (Next.js)"
        A[SSG: Product Pages]
        B[CSR: Cart/Checkout]
        C[ISR: Category Pages]
    end

    subgraph "Backend (Express)"
        D[API Gateway]
        E[Product Service]
        F[Order Service]
        G[Auth Service]
        H[Payment Service]
    end

    subgraph "Data Layer"
        I[(PostgreSQL<br/>Orders, Users)]
        J[(MongoDB<br/>Products, Reviews)]
        K[(Redis<br/>Cache, Sessions)]
        L[S3 / Object Storage<br/>Images]
    end

    A --> D
    B --> D
    C --> D
    D --> E & F & G & H
    E --> J & K
    F --> I & K
    G --> I & K
    H --> I
    E --> L
    L --> M[CDN]
```

---

## Key Concepts to Know

| Concept | What It Means |
|---------|--------------|
| CAP Theorem | Can only guarantee 2 of 3: Consistency, Availability, Partition tolerance |
| ACID | Atomicity, Consistency, Isolation, Durability (database transactions) |
| BASE | Basically Available, Soft state, Eventually consistent (NoSQL) |
| Load Balancing | Distributing requests across servers |
| Sharding | Splitting data across databases |
| Replication | Copying data for redundancy |
| Message Queue | Async communication (RabbitMQ, Kafka, BullMQ) |
| Idempotency | Same operation produces same result regardless of repetition |

## Interview Questions

1. **How would you design a URL shortener?** — Generate unique short code (base62 of incrementing ID or hash), store mapping in database + Redis cache, redirect on lookup. Handle collisions, custom aliases, and analytics.

2. **How would you design a real-time chat application?** — WebSocket connections through load balancer, message stored in database, Redis Pub/Sub for cross-server communication, message queue for delivery guarantees.

3. **Explain the CAP theorem with an example.** — In a distributed system, during a network partition (P), you must choose between Consistency (C) — all nodes see the same data — or Availability (A) — every request gets a response. MongoDB favors CP; Cassandra favors AP.

## References

- [System Design Primer](https://github.com/donnemartin/system-design-primer)
- [Designing Data-Intensive Applications (Book)](https://dataintensive.net/)
- [ByteByteGo](https://bytebytego.com/)
