# Scaling Strategies

> Approaches to handle increasing load, users, and data in MERN applications.

## Purpose

Every successful application eventually faces scaling challenges. Understanding scaling strategies upfront helps you make architectural decisions that don't become bottlenecks later.

---

## Vertical vs Horizontal Scaling

```mermaid
graph TB
    subgraph "Vertical Scaling (Scale Up)"
        A[Small Server<br/>2 CPU, 4GB RAM] --> B[Big Server<br/>16 CPU, 64GB RAM]
    end

    subgraph "Horizontal Scaling (Scale Out)"
        C[Server 1] 
        D[Server 2]
        E[Server 3]
        F[Server 4]
        G[Load Balancer] --> C
        G --> D
        G --> E
        G --> F
    end
```

| Aspect | Vertical | Horizontal |
|--------|----------|-----------|
| Approach | Bigger machine | More machines |
| Cost | Expensive at scale | Linear cost |
| Downtime | Usually required | Zero downtime |
| Limit | Hardware ceiling | Nearly unlimited |
| Complexity | Simple | Complex |
| Best for | Database | Stateless APIs |

---

## Scaling the Node.js Application Layer

### PM2 Cluster Mode (Single Server)

```bash
# ecosystem.config.js
module.exports = {
  apps: [{
    name: 'api',
    script: 'dist/server.js',
    instances: 'max',       // Use all CPU cores
    exec_mode: 'cluster',
    max_memory_restart: '500M',
    env_production: {
      NODE_ENV: 'production',
    },
  }],
};
```

### Load Balancer (Multiple Servers)

```nginx
upstream api_servers {
    least_conn;
    server 10.0.0.1:3000 weight=3;
    server 10.0.0.2:3000 weight=3;
    server 10.0.0.3:3000 weight=1;  # Less powerful server
    
    # Health checks
    server 10.0.0.4:3000 backup;     # Failover only
}
```

### Container Orchestration (Kubernetes)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-server
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  template:
    spec:
      containers:
        - name: api
          image: myapp/api:latest
          resources:
            requests:
              cpu: "250m"
              memory: "256Mi"
            limits:
              cpu: "500m"
              memory: "512Mi"
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-server
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

---

## Scaling the Database

### Read Replicas

```mermaid
graph TB
    A[Write Requests] --> B[Primary DB]
    B -->|Replication| C[Read Replica 1]
    B -->|Replication| D[Read Replica 2]
    
    E[Read Requests] --> F[Load Balancer]
    F --> C
    F --> D
```

### Database Scaling Strategies

| Strategy | How | Best For |
|----------|-----|----------|
| Read replicas | Separate read/write databases | Read-heavy workloads |
| Connection pooling | Reuse database connections | All applications |
| Query optimization | Indexes, EXPLAIN ANALYZE | All applications |
| Caching (Redis) | Cache frequent queries | Repeated queries |
| Sharding | Split data across databases | Very large datasets |
| Partitioning | Split tables by range/date | Time-series data |

---

## Scaling the Frontend

### Static Asset Optimization
- CDN for global distribution
- Code splitting per route
- Image optimization (WebP, lazy loading)
- Font subsetting and preloading
- Tree shaking unused code

### Edge Computing
- Middleware at CDN edge (Vercel Edge, Cloudflare Workers)
- Reduces latency for auth checks, redirects, A/B testing

---

## Scaling Checklist

```mermaid
flowchart TD
    A[App is slow] --> B{Where is the bottleneck?}
    B -->|API response time| C[Profile API endpoints]
    B -->|Database queries| D[Add indexes, caching, read replicas]
    B -->|Frontend loading| E[Code splitting, CDN, compression]
    B -->|Too many requests| F[Rate limiting, load balancing]
    
    C --> G{CPU-bound?}
    G -->|Yes| H[Add more instances / workers]
    G -->|No| I{I/O-bound?}
    I -->|Yes| J[Optimize queries, add caching]
```

## Interview Questions

1. **How would you scale a Node.js application?** — Start with PM2 cluster mode (vertical), then add load balancer with multiple servers (horizontal), then container orchestration (Kubernetes) for auto-scaling.

2. **What is database sharding?** — Splitting a database into smaller pieces (shards) distributed across multiple servers. Each shard holds a subset of the data. Useful for very large datasets that exceed single-server capacity.

3. **How do you handle sessions in a horizontally scaled environment?** — Use centralized session storage (Redis) instead of in-memory sessions. All server instances share the same session store.

4. **What is a connection pool?** — A cache of reusable database connections. Instead of creating/destroying connections per request (expensive), connections are borrowed from and returned to the pool.

## Checklist

- [ ] Application is stateless (no in-memory state)
- [ ] Sessions stored in Redis (not in memory)
- [ ] Database connection pooling configured
- [ ] Indexes created for all query patterns
- [ ] Caching layer (Redis) for frequent queries
- [ ] CDN configured for static assets
- [ ] Load balancer configured for multiple instances
- [ ] Health check endpoints implemented
- [ ] Auto-scaling policies defined
- [ ] Monitoring and alerting in place

## References

- [The Art of Scalability](https://theartofscalability.com/)
- [High Scalability Blog](http://highscalability.com/)
- [System Design Primer](https://github.com/donnemartin/system-design-primer)
