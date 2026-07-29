# Caching with Redis

> Redis is an in-memory data store used for caching, session management, rate limiting, and real-time features.

## Purpose

Redis dramatically improves application performance by storing frequently accessed data in memory, reducing database load and response times from hundreds of milliseconds to single-digit milliseconds.

## Why It Exists

### The Problem

1. **Database queries are slow**: Even indexed queries take 5-50ms; complex queries take 100-500ms
2. **Repeated computations**: Same data computed for every request
3. **Session storage**: File-based sessions don't scale across multiple servers
4. **Rate limiting**: Tracking request counts in a database is too slow

### What Redis Provides

- **In-memory storage**: Sub-millisecond read/write
- **Data structures**: Strings, hashes, lists, sets, sorted sets, streams
- **TTL (Time to Live)**: Automatic expiration of cached data
- **Pub/Sub**: Real-time messaging between services
- **Persistence**: Optional disk persistence (RDB, AOF)
- **Clustering**: Horizontal scaling across multiple nodes

## How It Works

```mermaid
sequenceDiagram
    Browser->>API: GET /api/products
    API->>Redis: Check cache
    alt Cache hit
        Redis->>API: Cached data (1ms)
        API->>Browser: Response (fast!)
    else Cache miss
        Redis->>API: null
        API->>Database: Query products (50ms)
        Database->>API: Products data
        API->>Redis: Set cache (TTL: 5min)
        API->>Browser: Response
    end
```

## Common Caching Patterns

### Cache-Aside (Lazy Loading)

```typescript
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

async function getProducts(): Promise<Product[]> {
  const cacheKey = 'products:all';

  // 1. Check cache
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  // 2. Cache miss — query database
  const products = await db.product.findMany();

  // 3. Store in cache with TTL
  await redis.set(cacheKey, JSON.stringify(products), 'EX', 300); // 5 minutes

  return products;
}
```

### Write-Through Cache

```typescript
async function updateProduct(id: string, data: UpdateProductDTO) {
  // 1. Update database
  const product = await db.product.update({ where: { id }, data });

  // 2. Update cache immediately
  await redis.set(`product:${id}`, JSON.stringify(product), 'EX', 300);

  // 3. Invalidate list cache
  await redis.del('products:all');

  return product;
}
```

### Session Storage

```typescript
import session from 'express-session';
import RedisStore from 'connect-redis';

app.use(session({
  store: new RedisStore({ client: redis }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: true, maxAge: 86400000 }, // 24 hours
}));
```

### Rate Limiting

```typescript
async function rateLimiter(req: Request, res: Response, next: NextFunction) {
  const key = `ratelimit:${req.ip}`;
  const requests = await redis.incr(key);

  if (requests === 1) {
    await redis.expire(key, 60); // Window: 60 seconds
  }

  if (requests > 100) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  next();
}
```

## When to Use Redis

- ✅ Caching database query results
- ✅ Session storage (multi-server deployments)
- ✅ Rate limiting
- ✅ Real-time leaderboards (sorted sets)
- ✅ Job queues (Bull/BullMQ)
- ✅ Pub/Sub messaging
- ✅ Temporary data (OTP codes, password reset tokens)

## When NOT to Use Redis

- ❌ Primary data store (data is in memory, limited by RAM)
- ❌ Complex queries (Redis is key-value, not a query engine)
- ❌ Large datasets that don't fit in RAM
- ❌ When you need ACID transactions across multiple keys

## Cache Invalidation Strategies

| Strategy | How It Works | Best For |
|----------|-------------|----------|
| TTL-based | Cache expires after N seconds | Most use cases |
| Event-based | Invalidate on write/update | Real-time accuracy |
| Version-based | Cache key includes version number | API responses |
| Tag-based | Group keys by tags, invalidate by tag | Related data sets |

> **"There are only two hard things in Computer Science: cache invalidation and naming things."** — Phil Karlton

## Performance Considerations

- Redis operates in **single-digit microseconds** for simple operations
- Use **pipelining** for multiple commands: `redis.pipeline().get('a').get('b').exec()`
- Use **connection pooling**: Don't create new connections per request
- Set **appropriate TTLs**: Too short = cache misses; too long = stale data
- Monitor **memory usage**: Redis evicts keys when memory is full (configure eviction policy)

## Interview Questions

1. **What is the cache-aside pattern?** — Application checks cache first. On miss, queries the database, stores result in cache, and returns. The application manages both cache and database.

2. **How do you handle cache invalidation?** — TTL-based expiration, event-driven invalidation on writes, or versioned cache keys. The strategy depends on data freshness requirements.

3. **What happens when Redis runs out of memory?** — Depends on the eviction policy: `noeviction` (errors on write), `allkeys-lru` (evicts least recently used), `volatile-ttl` (evicts keys with shortest TTL).

## Checklist

- [ ] Redis connection with reconnection logic
- [ ] Cache keys follow naming convention (`entity:id:field`)
- [ ] TTL set for all cached data
- [ ] Cache invalidation strategy defined
- [ ] Connection pooling configured
- [ ] Memory monitoring in place
- [ ] Fallback to database when Redis is unavailable

## References

- [Redis Documentation](https://redis.io/docs/)
- [ioredis — Node.js Redis client](https://github.com/redis/ioredis)
- [Caching Strategies](https://docs.aws.amazon.com/AmazonElastiCache/latest/red-ug/Strategies.html)
