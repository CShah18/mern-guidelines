# CDN, Reverse Proxy & Nginx

> Infrastructure components that sit between users and your application server to improve performance, security, and reliability.

## Purpose

A CDN, reverse proxy, and Nginx form the infrastructure layer that handles static asset delivery, load balancing, SSL termination, caching, and request routing — critical for production-grade MERN applications.

---

## CDN (Content Delivery Network)

### What It Is

A globally distributed network of servers that caches and serves static content (images, CSS, JS, videos) from the server closest to the user.

### How It Works

```mermaid
flowchart LR
    A[User in Tokyo] --> B[CDN Edge - Tokyo]
    C[User in London] --> D[CDN Edge - London]
    E[User in New York] --> F[CDN Edge - New York]
    B --> G[Origin Server - US West]
    D --> G
    F --> G
    
    style B fill:#4CAF50,color:#fff
    style D fill:#4CAF50,color:#fff
    style F fill:#4CAF50,color:#fff
```

### When to Use
- ✅ Serving static assets (images, CSS, JS, fonts)
- ✅ Global user base (reduce latency worldwide)
- ✅ High-traffic websites
- ✅ Video/media delivery

### Popular CDN Providers

| Provider | Strength | Best For |
|----------|----------|----------|
| Cloudflare | Free tier, DDoS protection, Workers | Most projects |
| Vercel Edge | Integrated with Next.js | Next.js projects |
| AWS CloudFront | Deep AWS integration | AWS infrastructure |
| Fastly | Real-time purging, edge compute | Enterprise |

### CDN Configuration Headers

```nginx
# Cache static assets for 1 year
location ~* \.(jpg|jpeg|png|gif|ico|css|js|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# Don't cache HTML (always fresh)
location ~* \.html$ {
    add_header Cache-Control "no-cache, no-store, must-revalidate";
}
```

---

## Reverse Proxy

### What It Is

A server that sits in front of your application servers, forwarding client requests to the appropriate backend and returning the response.

### Why It Matters

```mermaid
flowchart LR
    A[Client] --> B[Reverse Proxy<br/>Nginx]
    B --> C[App Server 1<br/>:3001]
    B --> D[App Server 2<br/>:3002]
    B --> E[App Server 3<br/>:3003]
    B --> F[Static Files]
```

### Benefits
- **SSL termination**: Handle HTTPS at the proxy, not in Node.js
- **Load balancing**: Distribute traffic across multiple Node.js instances
- **Static file serving**: Nginx serves static files 10x faster than Node.js
- **Request buffering**: Buffer slow client connections
- **Caching**: Cache responses to reduce backend load
- **Security**: Hide application server details, rate limiting

---

## Nginx

### What It Is

Nginx (pronounced "engine-x") is a high-performance web server, reverse proxy, and load balancer used by over 30% of all websites.

### Production Nginx Configuration for MERN

```nginx
# /etc/nginx/nginx.conf
worker_processes auto;
events {
    worker_connections 1024;
}

http {
    # Compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml;
    gzip_min_length 256;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

    # Upstream — your Node.js servers
    upstream node_backend {
        least_conn;  # Load balancing strategy
        server 127.0.0.1:3001;
        server 127.0.0.1:3002;
        server 127.0.0.1:3003;
    }

    server {
        listen 80;
        server_name example.com;
        return 301 https://$server_name$request_uri;  # Redirect HTTP → HTTPS
    }

    server {
        listen 443 ssl http2;
        server_name example.com;

        # SSL
        ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;
        ssl_protocols TLSv1.2 TLSv1.3;

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

        # Static files (React/Next.js build output)
        location /static/ {
            alias /var/www/app/build/static/;
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # API proxy
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://node_backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }

        # SPA fallback — serve index.html for all routes
        location / {
            root /var/www/app/build;
            try_files $uri $uri/ /index.html;
        }
    }
}
```

### Why Use Nginx Instead of Serving Everything from Node.js

| Task | Nginx | Node.js |
|------|-------|---------|
| Static files | 10x faster | Slower, blocks event loop |
| SSL termination | Optimized | Works but adds overhead |
| Gzip compression | Efficient | CPU overhead on event loop |
| Connection handling | 10,000+ concurrent | Hundreds before degradation |
| Load balancing | Built-in | Requires external tool |

---

## Production Architecture

```mermaid
graph TB
    A[Users] --> B[CDN<br/>Cloudflare]
    B --> C[Load Balancer<br/>Nginx]
    
    C --> D[Node.js App 1<br/>PM2 Cluster]
    C --> E[Node.js App 2<br/>PM2 Cluster]
    
    D --> F[(Database<br/>PostgreSQL/MongoDB)]
    E --> F
    D --> G[(Cache<br/>Redis)]
    E --> G
```

## Debugging Tips

- **502 Bad Gateway**: Node.js server is down — check `pm2 status`
- **504 Gateway Timeout**: Node.js is too slow — check for blocking operations
- **413 Request Entity Too Large**: Increase `client_max_body_size` in Nginx
- **Mixed content errors**: Ensure all resources load over HTTPS

## Interview Questions

1. **What is a reverse proxy and why use one?** — A server that forwards client requests to backend servers. Benefits: SSL termination, load balancing, static file serving, security, and caching.

2. **Why not serve static files from Node.js?** — Nginx handles static files 10x faster without blocking the event loop. Node.js should focus on dynamic content and business logic.

3. **How does a CDN improve performance?** — By caching static assets on servers geographically close to users, reducing latency and bandwidth on the origin server.

## Checklist

- [ ] Nginx configured as reverse proxy
- [ ] SSL/TLS configured with auto-renewal (Let's Encrypt)
- [ ] Gzip compression enabled
- [ ] Static files served by Nginx, not Node.js
- [ ] Rate limiting configured for API endpoints
- [ ] Security headers set
- [ ] HTTP → HTTPS redirect configured
- [ ] CDN configured for static assets
- [ ] Load balancing across multiple Node.js instances

## References

- [Nginx Documentation](https://nginx.org/en/docs/)
- [Cloudflare CDN](https://www.cloudflare.com/cdn/)
- [Digital Ocean — Nginx Guide](https://www.digitalocean.com/community/tutorials/understanding-nginx-http-proxying-load-balancing-buffering-and-caching)
