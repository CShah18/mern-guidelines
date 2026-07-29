# Development Workflow

> Day-to-day development practices, scripts, debugging, and team collaboration patterns for MERN projects.

## Purpose

A well-defined development workflow ensures consistency across the team, reduces friction during collaboration, and catches issues before they reach production.

## Why It Matters

- **Speed**: Developers know exactly what to do at each step
- **Quality**: Automated checks prevent bugs from shipping
- **Collaboration**: Clear processes reduce merge conflicts and miscommunication
- **Onboarding**: New developers become productive faster

---

## Daily Development Loop

```mermaid
flowchart LR
    A[Pull latest] --> B[Create branch]
    B --> C[Write code]
    C --> D[Run tests]
    D --> E[Commit]
    E --> F[Push]
    F --> G[Create PR]
    G --> H[Code review]
    H --> I[Merge]
    I --> A
```

### Step-by-Step

```bash
# 1. Start your day — pull latest
git checkout main
git pull origin main

# 2. Create a feature branch
git checkout -b feat/user-profile

# 3. Start dev server
npm run dev

# 4. Write code, run tests frequently
npm run test:watch

# 5. Before committing — lint and format
npm run lint
npm run format

# 6. Commit with conventional message
git add .
git commit -m "feat(users): add profile page with avatar upload"

# 7. Push and create PR
git push -u origin feat/user-profile
```

---

## Package.json Scripts

### Backend (Express + TypeScript)

```json
{
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "lint": "eslint src/",
    "lint:fix": "eslint src/ --fix",
    "format": "prettier --write 'src/**/*.{ts,json}'",
    "format:check": "prettier --check 'src/**/*.{ts,json}'",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "db:migrate": "prisma migrate dev",
    "db:seed": "tsx prisma/seed.ts",
    "db:studio": "prisma studio",
    "typecheck": "tsc --noEmit",
    "validate": "npm run typecheck && npm run lint && npm run test"
  }
}
```

### Frontend (React + Vite)

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint src/",
    "lint:fix": "eslint src/ --fix",
    "format": "prettier --write 'src/**/*.{ts,tsx,css}'",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "typecheck": "tsc --noEmit",
    "validate": "npm run typecheck && npm run lint && npm run test"
  }
}
```

### Script Naming Convention

| Prefix | Purpose | Example |
|--------|---------|---------|
| `dev` | Development mode | `dev`, `dev:api` |
| `build` | Production build | `build`, `build:client` |
| `start` | Production start | `start` |
| `test` | Testing | `test`, `test:watch`, `test:e2e` |
| `lint` | Linting | `lint`, `lint:fix` |
| `format` | Formatting | `format`, `format:check` |
| `db:` | Database operations | `db:migrate`, `db:seed` |
| `validate` | All checks combined | `validate` |

---

## Hot Reloading Setup

### Backend with tsx

```bash
# Install tsx (TypeScript executor with watch mode)
npm install -D tsx

# Run with watch mode
npx tsx watch src/server.ts
```

**Why tsx over nodemon + ts-node?**
- Faster startup (uses esbuild under the hood)
- Zero config
- Built-in watch mode
- Better TypeScript support

### Frontend with Vite

Vite provides HMR (Hot Module Replacement) out of the box. No additional configuration needed.

```bash
npm run dev
# Server starts at http://localhost:5173 with instant HMR
```

---

## Debugging

### VS Code Debugging (Backend)

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Server",
      "type": "node",
      "request": "launch",
      "runtimeExecutable": "npx",
      "runtimeArgs": ["tsx", "src/server.ts"],
      "env": {
        "NODE_ENV": "development"
      },
      "console": "integratedTerminal",
      "restart": true
    },
    {
      "name": "Debug Tests",
      "type": "node",
      "request": "launch",
      "runtimeExecutable": "npx",
      "runtimeArgs": ["vitest", "run", "--reporter=verbose"],
      "console": "integratedTerminal"
    }
  ]
}
```

### Console Debugging Best Practices

```typescript
// ❌ Bad: Generic console.log
console.log(user);
console.log('here');
console.log(data);

// ✅ Good: Labeled, structured logging
console.log('[UserService] Fetching user:', { userId, timestamp: Date.now() });
console.table(users);
console.time('db-query');
await db.query(...);
console.timeEnd('db-query');
```

### React DevTools

Install the React DevTools browser extension for:
- Component tree inspection
- Props and state debugging
- Performance profiling
- Hook state inspection

### Network Debugging

```typescript
// Add request/response interceptor for debugging
import axios from 'axios';

if (process.env.NODE_ENV === 'development') {
  axios.interceptors.request.use((config) => {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  });

  axios.interceptors.response.use(
    (response) => {
      console.log(`[API] ${response.status} ${response.config.url}`);
      return response;
    },
    (error) => {
      console.error(`[API] Error:`, error.response?.status, error.message);
      return Promise.reject(error);
    },
  );
}
```

---

## Pre-commit Hooks

### Setup with Husky + lint-staged

```bash
# Install
npm install -D husky lint-staged

# Initialize Husky
npx husky init
```

### `.husky/pre-commit`

```bash
npx lint-staged
```

### `package.json` — lint-staged config

```json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{json,md,css}": [
      "prettier --write"
    ]
  }
}
```

### `.husky/commit-msg`

```bash
npx --no -- commitlint --edit $1
```

### commitlint config

```bash
npm install -D @commitlint/cli @commitlint/config-conventional
```

```javascript
// commitlint.config.js
export default {
  extends: ['@commitlint/config-conventional'],
};
```

---

## API Testing During Development

### Thunder Client (VS Code)

Use the Thunder Client extension for quick API testing within VS Code.

### HTTP Files (REST Client)

Create `.http` files for version-controlled API tests:

```http
### Health Check
GET http://localhost:3000/api/health

### Login
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123"
}

### Get Users (Authenticated)
GET http://localhost:3000/api/users
Authorization: Bearer {{token}}
```

### Programmatic API Testing

```typescript
// scripts/test-api.ts
const BASE_URL = 'http://localhost:3000/api';

async function testAPI() {
  // Login
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@example.com', password: 'test123' }),
  });
  const { token } = await loginRes.json();
  console.log('Login:', loginRes.status);

  // Get users
  const usersRes = await fetch(`${BASE_URL}/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log('Users:', usersRes.status, await usersRes.json());
}

testAPI().catch(console.error);
```

---

## Docker Development Environment

### `docker-compose.yml` (Development)

```yaml
version: '3.8'

services:
  api:
    build:
      context: ./server
      dockerfile: Dockerfile.dev
    ports:
      - '3000:3000'
    volumes:
      - ./server/src:/app/src  # Hot reload
    env_file:
      - ./server/.env
    depends_on:
      - db
      - redis

  web:
    build:
      context: ./client
      dockerfile: Dockerfile.dev
    ports:
      - '5173:5173'
    volumes:
      - ./client/src:/app/src  # Hot reload

  db:
    image: postgres:16
    ports:
      - '5432:5432'
    environment:
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: password
      POSTGRES_DB: myapp
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - '6379:6379'

volumes:
  pgdata:
```

---

## Team Collaboration

### Branch Naming Convention

```
feat/short-description     # New feature
fix/short-description      # Bug fix
refactor/short-description # Code refactoring
docs/short-description     # Documentation
test/short-description     # Adding tests
chore/short-description    # Maintenance
```

### Pull Request Template

Create `.github/pull_request_template.md`:

```markdown
## What

Brief description of changes.

## Why

Why are these changes needed?

## How

How were the changes implemented?

## Testing

- [ ] Unit tests added/updated
- [ ] Manual testing done
- [ ] No breaking changes

## Screenshots (if UI change)
```

---

## Debugging Tips

- **Port conflict**: `lsof -i :3000` or `netstat -tlnp | grep 3000`
- **Module not found**: Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- **TypeScript errors after pulling**: Run `npm run typecheck` to see full error list
- **Stale data**: Clear browser cache / React Query cache
- **Docker issues**: `docker compose down -v && docker compose up --build`

---

## FAQ

### Should I use `npm run dev` or `docker compose up`?

Use `npm run dev` for fast iteration on a single service. Use `docker compose` when you need the full stack (API + DB + Redis + frontend) running together.

### How often should I commit?

Commit after every meaningful, working change. Multiple small commits are better than one massive commit. You can squash on merge.

### Should I write tests before or after code?

Start with tests for complex logic (TDD). Write tests after for straightforward CRUD. The key is: **tests exist before PR merge**.

---

## Interview Questions

1. **What is HMR and why is it important?**
   - Hot Module Replacement updates modules in the browser without a full page reload, preserving application state and dramatically speeding up development iteration.

2. **Explain pre-commit hooks. Why use them?**
   - Pre-commit hooks run automated checks (lint, format, type-check) before each commit, preventing broken code from entering version control. Tools: Husky + lint-staged.

3. **What's the difference between `tsx` and `ts-node`?**
   - tsx uses esbuild for fast TypeScript execution without type-checking. ts-node uses the TypeScript compiler, which is slower but performs type-checking. Use tsx for dev servers, tsc for type-checking separately.

4. **How do you handle environment-specific configurations?**
   - Use `.env` files (`.env.development`, `.env.production`) with a validation schema. Never commit secrets. Use `.env.example` as a template.

---

## Checklist

- [ ] `npm run dev` starts the app in under 5 seconds
- [ ] Hot reloading works for both frontend and backend
- [ ] Pre-commit hooks configured (lint + format)
- [ ] Commit message convention enforced
- [ ] VS Code debug configuration works
- [ ] Docker Compose file for full-stack development
- [ ] API testing setup (Thunder Client / .http files)
- [ ] Branch naming convention documented
- [ ] PR template created
- [ ] `npm run validate` runs all checks

---

## References

- [tsx — TypeScript Execute](https://github.com/privatenumber/tsx)
- [Husky — Git Hooks](https://typicode.github.io/husky/)
- [lint-staged](https://github.com/lint-staged/lint-staged)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Vite HMR](https://vitejs.dev/guide/features.html#hot-module-replacement)
