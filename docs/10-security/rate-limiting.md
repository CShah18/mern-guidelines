# Rate Limiting & DoS Prevention

> Protecting your API from brute-force attacks and volumetric floods.

## Why Rate Limit?

1. **Prevent Brute Force**: Attackers trying 10,000 passwords a second on your `/login` route.
2. **Prevent Denial of Service (DoS)**: A single malicious user sending enough heavy requests to consume all your server's CPU/RAM, bringing the site down for everyone else.
3. **Cost Control**: Preventing abuse of expensive third-party APIs (e.g., OpenAI or Twilio SMS).

## 1. Basic Rate Limiting (In-Memory)

The `express-rate-limit` package is the standard for Node.js.

```typescript
import rateLimit from 'express-rate-limit';

// Global limiter: 100 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100,
  message: 'Too many requests from this IP, please try again in 15 minutes',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Apply to all routes
app.use(globalLimiter);
```

## 2. Strict Rate Limiting (Sensitive Routes)

Certain routes (login, password reset, OTP generation) need *much* stricter limits to prevent brute-forcing.

```typescript
// Login limiter: 5 attempts per hour
const loginLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: 'Too many login attempts, please try again after an hour'
});

// Apply ONLY to the login route
app.post('/api/auth/login', loginLimiter, authController.login);
```

## 3. Distributed Rate Limiting (Redis)

**The Problem with In-Memory:** If you scale your Node.js app to 4 PM2 instances or 4 Docker containers behind a load balancer, an in-memory rate limiter tracks IPs *per instance*. A limit of 100 requests becomes 400 requests because the attacker hits all 4 servers.

**The Solution:** Use Redis as the centralized store for rate limiting.

```typescript
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { createClient } from 'redis';

const redisClient = createClient({ url: process.env.REDIS_URL });
await redisClient.connect();

const redisLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  store: new RedisStore({
    sendCommand: (...args: string[]) => redisClient.sendCommand(args),
  }),
});

app.use(redisLimiter);
```

## 4. Reverse Proxy Limiting (Nginx / Cloudflare)

The absolute best place to rate limit is *before* the request even reaches Node.js.

If an attacker sends 100,000 requests a second, even a Redis-backed Express rate limiter might consume enough CPU to crash the server simply by evaluating the requests.

Services like **Cloudflare** (WAF) or your **Nginx reverse proxy** should handle volumetric DoS attacks, dropping bad traffic at the edge.

## Interview Questions

1. **Why is it important to use Redis for rate limiting in a microservices or clustered environment?** — Because in-memory rate limiters do not share state between processes. If you run 4 instances of your app, a user could bypass a "5 request limit" by sending 20 requests, assuming the load balancer distributes them evenly. Redis provides a single source of truth for all instances.

2. **What HTTP status code is returned when a user exceeds a rate limit?** — `429 Too Many Requests`.

## Checklist

- [ ] Global rate limiter applied to all API routes
- [ ] Stricter rate limiters applied to `/login`, `/register`, and `/forgot-password`
- [ ] Redis Store used if running in a clustered/multi-server environment
- [ ] Trust proxy configured if Node is behind Nginx/Cloudflare (`app.set('trust proxy', 1)`) so the rate limiter reads the real client IP, not the proxy's IP.

## References
- [express-rate-limit documentation](https://www.npmjs.com/package/express-rate-limit)


## Commands & Suggestions

### Installation
```bash
npm install express-rate-limit
```

### Practical Suggestions
- **Proxy Trust:** If your Node.js app is running behind a reverse proxy like Nginx or a load balancer (like AWS ELB), `req.ip` will be incorrect (it will show the load balancer's IP). You MUST enable `app.set('trust proxy', 1)` in Express so the rate limiter uses the correct `X-Forwarded-For` IP address.
- **Redis Store:** For distributed systems running multiple Node instances, the default memory store for `express-rate-limit` won't work correctly. You must configure it to use a `RedisStore` so all instances share the same hit counters.

