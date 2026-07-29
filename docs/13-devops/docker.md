# Docker & Containerization

> "It works on my machine" -> "It works everywhere."

Docker solves the problem of environment discrepancies. A Docker container packages your application code along with its precise dependencies (Node.js version, OS libraries) so it runs exactly the same on a developer's Mac, a CI/CD pipeline, and an AWS Linux server.

## 1. Dockerfile (Node.js API)

A `Dockerfile` is a recipe to build your application image.

### Best Practices:
- Use Alpine Linux or slim images (e.g., `node:20-alpine`) to keep image sizes small (100MB instead of 1GB).
- Utilize multi-stage builds to avoid shipping `devDependencies` (like TypeScript or Jest) to production.
- Run the application as a non-root user for security.

```dockerfile
# --- Stage 1: Build ---
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files and install ALL dependencies (including devDependencies)
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install

# Copy source code and build (compile TypeScript to JS)
COPY . .
RUN pnpm run build

# --- Stage 2: Production ---
FROM node:20-alpine AS runner

WORKDIR /app

# Set environment to production
ENV NODE_ENV=production

# Copy only package files and install ONLY production dependencies
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --prod

# Copy compiled code from the builder stage
COPY --from=builder /app/dist ./dist

# Run as a non-root user for better security
USER node

# Expose port
EXPOSE 3000

# Start command
CMD ["node", "dist/app.js"]
```

## 2. Docker Compose (Local Development)

In development, you often need to run your Node.js API, a React frontend, a PostgreSQL database, and Redis simultaneously. `docker-compose.yml` allows you to spin all of them up with a single command: `docker compose up`.

```yaml
# docker-compose.yml
version: '3.8'

services:
  api:
    build: 
      context: ./api
      dockerfile: Dockerfile.dev # Use a dev dockerfile that runs nodemon
    ports:
      - "3000:3000"
    volumes:
      - ./api:/app # Sync local files to container for hot-reloading
      - /app/node_modules # Don't overwrite container's node_modules
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/mydb
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis

  db:
    image: postgres:15-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
      POSTGRES_DB: mydb
    volumes:
      - postgres_data:/var/lib/postgresql/data # Persist data between restarts

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

## 3. The `.dockerignore` File

Just like `.gitignore`, this prevents heavy or sensitive files from being copied into your Docker image.

```
node_modules
npm-debug.log
.env
dist
.git
```

## Interview Questions

1. **What is a Multi-Stage Build and why use it?** — It allows you to use one Docker image to compile your code (which requires compilers, TypeScript, and heavy dev dependencies), and then copy *only the compiled output* into a second, much smaller, bare-bones image to run in production. This drastically reduces the final image size and attack surface.

2. **Why should you run Docker containers as a non-root user?** — By default, processes in a Docker container run as the root user. If a hacker finds a vulnerability in your Node.js app and escapes the container, they could potentially gain root access to the host machine. Running as a restricted user mitigates this risk.

## Checklist

- [ ] Node.js images use `-alpine` or `-slim` tags
- [ ] Multi-stage builds used to exclude `devDependencies` from production
- [ ] `.dockerignore` configured to exclude `node_modules` and `.env`
- [ ] Application process runs as a non-root user (`USER node`)

## References
- [Dockerizing a Node.js web app (Official Guide)](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)
- [Node.js Docker Best Practices](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md)


## Commands & Suggestions

### Practical Suggestions
- **Multi-Stage Builds:** Always use multi-stage builds for Node.js. Build the TypeScript files in stage 1, then copy ONLY the compiled `.js` files and production `node_modules` to stage 2. This shrinks image sizes from 1GB+ down to ~150MB.
- **Use `.dockerignore`:** Just like `.gitignore`, ensure `node_modules`, `dist`, and `.env` are excluded from being copied into the container context during `docker build`.
- **Run as Non-Root:** Add `USER node` to the end of your Dockerfile to prevent the Node.js process from running with root privileges, reducing the blast radius of a potential RCE vulnerability.

