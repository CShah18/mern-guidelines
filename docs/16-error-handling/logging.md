# Logging & Observability

> Knowing exactly what your application is doing in production.

`console.log()` is for debugging on localhost. In a production environment, standard `console.log` is insufficient because:
1. It is synchronous (blocks the event loop slightly).
2. It outputs raw text, making it impossible to search across millions of logs efficiently.
3. It has no concept of log levels (Info vs Error vs Warn).

## 1. Structured Logging (JSON)

In production, all logs should be output as **JSON objects**. This is called Structured Logging.

When logs are JSON, log aggregators (like Datadog, ELK, AWS CloudWatch) can index the fields, allowing you to instantly search for things like: *"Show me all logs where `level=error` and `userId=123`."*

### Tools: Winston or Pino

`winston` is the classic choice. `pino` is a much faster, highly optimized alternative that creates almost zero overhead.

```typescript
// utils/logger.ts
import pino from 'pino';

// In development, Pino outputs pretty text. 
// In production, it outputs raw JSON for log aggregators.
const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  transport: process.env.NODE_ENV !== 'production' 
    ? { target: 'pino-pretty' } 
    : undefined,
});

export default logger;
```

### Usage

```typescript
// ❌ Bad (Unstructured)
console.log(`User ${user.id} purchased item ${item.id} for $${amount}`);

// ✅ Good (Structured)
logger.info({ 
  event: 'purchase',
  userId: user.id, 
  itemId: item.id, 
  amount 
}, 'User completed a purchase');
```

## 2. Request Logging

You should log every incoming HTTP request. This helps trace user journeys and identify slow routes.

### Tools: Morgan or Pino-HTTP

```typescript
// middleware/requestLogger.ts
import pinoHttp from 'pino-http';
import logger from '../utils/logger';

// Automatically logs the req method, url, status code, and response time
export const requestLogger = pinoHttp({
  logger,
  // Don't log health checks to avoid spam
  autoLogging: {
    ignore: (req) => req.url === '/health'
  }
});

// app.ts
app.use(requestLogger);
```

## 3. Correlation IDs (Tracing)

In a system with many microservices, or even just a busy monolithic API, it is difficult to know which logs belong to which user request.

**Solution:** Generate a unique `correlationId` (or `requestId`) at the very beginning of the HTTP request and attach it to every single log generated during that request.

```typescript
// 1. A middleware adds an ID to the request
app.use((req, res, next) => {
  req.id = crypto.randomUUID();
  next();
});

// 2. In your controller/service, pass the logger that contains the ID
app.get('/api/data', (req, res) => {
  // Now every log created by this child logger will automatically include { reqId: "uuid" }
  const reqLogger = logger.child({ reqId: req.id });
  
  reqLogger.info('Fetching data...');
  // ...
});
```

*(Note: `pino-http` handles basic request ID generation automatically).*

## Interview Questions

1. **Why is `console.log` bad for production Node.js applications?** — Standard `console.log` is often synchronous depending on the terminal/stream it outputs to, which can block the event loop under heavy load. More importantly, it outputs unstructured text, which is nearly impossible to query effectively in modern log aggregation tools compared to JSON structured logs.

2. **What is a Correlation ID?** — A unique identifier generated when a request enters a system. It is passed down through all functions, services, and microservices involved in handling that request, and attached to every log message. This allows a developer to trace the exact path of a single request across a massive, distributed system.

## Checklist

- [ ] `console.log` completely removed or disabled in production
- [ ] A structured logging library (Pino or Winston) used
- [ ] Logs output as JSON in production environments
- [ ] HTTP requests logged automatically with response times
- [ ] Correlation IDs used to track logs related to a single request

## References
- [Pino - Super fast Node.js logger](https://getpino.io/)
- [The 12 Factor App: Logs](https://12factor.net/logs)


## Commands & Suggestions

### Installation
```bash
npm install pino pino-pretty
```

### Practical Suggestions
- **Never use console.log in Production:** `console.log` blocks the main thread and provides no structure. Use Pino to output structured JSON logs.
- **Pretty Print in Dev:** Reading JSON logs in your local terminal is a nightmare. Pipe your dev script through `pino-pretty` to get formatted, colorized output: `"dev": "nodemon src/server.ts | pino-pretty"`.

