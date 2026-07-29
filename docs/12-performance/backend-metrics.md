# Backend Metrics & Profiling

> Monitoring the health, speed, and efficiency of your Node.js server.

If your frontend is perfectly optimized but your API takes 3 seconds to respond, the user experience will still be terrible.

## Key Backend Metrics

1. **Latency (Response Time)**: How long it takes the server to process a request and send a response (usually measured in milliseconds). Focus on the **p95** or **p99** (95th/99th percentile) latency, not the average. If the average is 50ms, but the p99 is 3000ms, 1 out of every 100 users is having a terrible experience.
2. **Throughput (RPS)**: Requests Per Second. How many concurrent requests your server can handle before latency spikes.
3. **Error Rate**: The percentage of requests resulting in 5xx HTTP status codes.
4. **Memory Usage**: Monitoring for memory leaks.

## Identifying Bottlenecks

In a Node.js/Express application, latency is almost always caused by one of three things:

### 1. Database Queries (The Usual Suspect)
- **Symptom**: High latency, low CPU usage on the Node server.
- **Cause**: Missing indexes (full table scans), N+1 queries, or pulling too much data over the network.
- **Fix**: Use `EXPLAIN ANALYZE` on your database. Add indexes. Select only required fields.

### 2. Blocking the Event Loop
- **Symptom**: High latency, high CPU usage on the Node server. The server becomes completely unresponsive to health checks.
- **Cause**: Running heavy synchronous JavaScript (e.g., parsing a 50MB JSON file, complex regex, synchronous hashing like `bcrypt.hashSync`).
- **Fix**: Move CPU-bound tasks to Worker Threads or external job queues (Redis + BullMQ).

### 3. External API Calls
- **Symptom**: Specific routes randomly take 5+ seconds.
- **Cause**: Awaiting a third-party API (Stripe, SendGrid) that is slow.
- **Fix**: Never make the user wait for a third-party API unless absolutely necessary for the immediate UI. Use webhooks or background queues to process external calls asynchronously.

## Monitoring & Profiling Tools

You cannot improve what you cannot measure. 

### 1. Application Performance Monitoring (APM)
Tools like **Datadog**, **New Relic**, or **Sentry** sit inside your Node.js application.
They provide visual graphs of your p99 latency, trace exactly how much time a request spent in the Express middleware vs the database, and alert you when error rates spike.

### 2. Node.js Built-in Profiler
If you suspect a CPU bottleneck (blocking the event loop), you can profile the V8 engine directly.

```bash
# Run your app with the profiler enabled
node --prof app.js

# Generate load using a tool like autocannon
npx autocannon -c 100 -d 10 http://localhost:3000

# Process the generated log file into a readable text file
node --prof-process isolate-0xnnnnnnnnnnnn-v8.log > processed.txt
```
The processed file will show you exactly which JavaScript functions consumed the most CPU ticks.

## Memory Leaks

A memory leak occurs when your Node.js application allocates memory (creates objects/arrays) but never allows the Garbage Collector to free it, eventually crashing the server with `FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory`.

**Common Causes:**
- Storing data in global variables (e.g., a massive array outside of a route handler that grows on every request).
- Unclosed database connections or event listeners.
- Extensive use of closures that capture large objects.

## Interview Questions

1. **Why should you look at the 99th percentile (p99) latency instead of the average?** — The average hides outliers. If 99 requests take 10ms, and 1 request takes 5000ms, the average is ~60ms (looks fine!). But the p99 is 5000ms, revealing that a significant portion of your users are experiencing severe lag.

2. **How do you find out what is causing a memory leak in Node.js?** — You take a Heap Snapshot using Chrome DevTools (connecting to the Node inspector) or tools like `heapdump`. You take one snapshot before applying load, and one after, then compare them to see which objects grew in memory and were not garbage collected.

## Checklist

- [ ] APM tool (Sentry, Datadog) configured in production
- [ ] Alerts set up for high p95 latency and 5xx error spikes
- [ ] CPU-heavy tasks offloaded to Worker Threads or background queues
- [ ] Load testing (e.g., using `autocannon` or `k6`) performed before major launches

## References
- [Node.js Performance Tuning](https://nodejs.org/en/docs/guides/simple-profiling/)
- [Sentry Performance Monitoring](https://docs.sentry.io/product/performance/)
