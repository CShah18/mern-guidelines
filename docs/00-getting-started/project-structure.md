# Project Structure

> Standard folder layouts and organization patterns for MERN stack projects.

## Purpose

A well-organized project structure makes code discoverable, reduces cognitive load, and enables teams to work independently on different features without stepping on each other's toes.

## Why It Matters

- **Discoverability**: New developers find code quickly
- **Scalability**: Structure grows with the project
- **Separation of concerns**: Each folder has a clear responsibility
- **Consistency**: Team members know where things belong

---

## Backend Project Structure (Node.js + Express)

### Feature-Based (Recommended for Production)

```
server/
├── src/
│   ├── config/
│   │   ├── database.ts        # Database connection
│   │   ├── env.ts             # Environment validation
│   │   └── logger.ts          # Logger configuration
│   ├── features/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.validation.ts
│   │   │   ├── auth.types.ts
│   │   │   └── auth.test.ts
│   │   ├── users/
│   │   │   ├── user.controller.ts
│   │   │   ├── user.service.ts
│   │   │   ├── user.routes.ts
│   │   │   ├── user.model.ts
│   │   │   ├── user.validation.ts
│   │   │   ├── user.types.ts
│   │   │   └── user.test.ts
│   │   └── products/
│   │       ├── product.controller.ts
│   │       ├── product.service.ts
│   │       ├── product.routes.ts
│   │       ├── product.model.ts
│   │       ├── product.validation.ts
│   │       ├── product.types.ts
│   │       └── product.test.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── validation.middleware.ts
│   │   └── rate-limit.middleware.ts
│   ├── shared/
│   │   ├── errors/
│   │   │   ├── AppError.ts
│   │   │   └── error-codes.ts
│   │   ├── types/
│   │   │   └── common.types.ts
│   │   └── utils/
│   │       ├── async-handler.ts
│   │       ├── pagination.ts
│   │       └── response.ts
│   ├── app.ts                 # Express app setup
│   └── server.ts              # Server entry point
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── tests/
│   ├── integration/
│   └── e2e/
├── .env.example
├── .eslintrc.js
├── .prettierrc
├── tsconfig.json
├── package.json
└── Dockerfile
```

### Why Feature-Based over Layer-Based

```
# ❌ Layer-Based (Anti-pattern at scale)
src/
├── controllers/     # 50 controller files mixed together
├── services/        # 50 service files mixed together
├── models/          # 50 model files mixed together
├── routes/          # 50 route files mixed together
└── middlewares/

# ✅ Feature-Based (Scales well)
src/
├── features/
│   ├── auth/        # Everything auth in one place
│   ├── users/       # Everything users in one place
│   └── products/    # Everything products in one place
└── shared/          # Truly shared code
```

**Why**: When you work on the "users" feature, you open ONE folder. Not four.

---

## Frontend Project Structure (React + Vite)

```
client/
├── public/
│   ├── favicon.ico
│   └── robots.txt
├── src/
│   ├── assets/
│   │   ├── images/
│   │   ├── fonts/
│   │   └── styles/
│   │       ├── global.css
│   │       └── variables.css
│   ├── components/
│   │   ├── ui/                 # Reusable UI primitives
│   │   │   ├── Button/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Button.module.css
│   │   │   │   └── Button.test.tsx
│   │   │   ├── Input/
│   │   │   ├── Modal/
│   │   │   └── index.ts        # Barrel export
│   │   └── layout/
│   │       ├── Header/
│   │       ├── Footer/
│   │       └── Sidebar/
│   ├── features/
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   └── types.ts
│   │   ├── dashboard/
│   │   └── profile/
│   ├── hooks/                  # Shared custom hooks
│   │   ├── useDebounce.ts
│   │   ├── useLocalStorage.ts
│   │   └── useMediaQuery.ts
│   ├── lib/                    # Third-party wrappers
│   │   ├── api-client.ts
│   │   └── query-client.ts
│   ├── pages/                  # Route pages
│   │   ├── HomePage.tsx
│   │   ├── LoginPage.tsx
│   │   └── DashboardPage.tsx
│   ├── providers/
│   │   ├── AuthProvider.tsx
│   │   └── ThemeProvider.tsx
│   ├── routes/
│   │   └── router.tsx
│   ├── types/
│   │   └── api.types.ts
│   ├── utils/
│   │   ├── format.ts
│   │   └── validation.ts
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## Next.js Project Structure (App Router)

```
├── public/
│   ├── images/
│   └── fonts/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── register/
│   │   │       └── page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   └── settings/
│   │   │       └── page.tsx
│   │   ├── api/
│   │   │   └── [...route]/
│   │   │       └── route.ts
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/
│   │   └── layout/
│   ├── features/
│   │   ├── auth/
│   │   └── dashboard/
│   ├── hooks/
│   ├── lib/
│   │   ├── db.ts
│   │   └── auth.ts
│   ├── types/
│   └── utils/
├── prisma/
│   └── schema.prisma
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## Full-Stack Monorepo Structure

```
project-root/
├── apps/
│   ├── web/                    # Next.js or Vite frontend
│   │   ├── src/
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── api/                    # Express backend
│       ├── src/
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   ├── shared/                 # Shared types, utils, constants
│   │   ├── src/
│   │   └── package.json
│   ├── ui/                     # Shared UI components
│   │   ├── src/
│   │   └── package.json
│   └── config/                 # Shared ESLint, TS configs
│       ├── eslint/
│       └── tsconfig/
├── docker-compose.yml
├── pnpm-workspace.yaml
├── package.json
└── turbo.json                  # or nx.json
```

### `pnpm-workspace.yaml`

```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

---

## Naming Conventions

| Item | Convention | Example |
|------|-----------|---------|
| Files (components) | PascalCase | `UserProfile.tsx` |
| Files (utils/hooks) | camelCase | `useAuth.ts`, `formatDate.ts` |
| Files (styles) | Component.module.css | `Button.module.css` |
| Directories | kebab-case | `user-profile/`, `api-client/` |
| Constants | UPPER_SNAKE | `MAX_RETRIES`, `API_BASE_URL` |
| Env variables | UPPER_SNAKE | `DATABASE_URL`, `JWT_SECRET` |
| Test files | Same as source + .test | `auth.service.test.ts` |

---

## Bad vs Good Examples

### ❌ Bad: God files

```
src/
├── utils.ts           # 2000 lines of mixed utilities
├── types.ts           # Every type in the app
├── helpers.ts         # What even goes here?
└── constants.ts       # 500 constants
```

### ✅ Good: Focused files

```
src/
├── utils/
│   ├── format.ts      # Date/number formatting
│   ├── validation.ts  # Input validation helpers
│   └── url.ts         # URL manipulation
├── types/
│   ├── api.types.ts   # API response types
│   ├── user.types.ts  # User domain types
│   └── common.types.ts
```

### ❌ Bad: Deep nesting

```
src/features/auth/components/forms/login/fields/email/EmailField.tsx
```

### ✅ Good: Flat within features

```
src/features/auth/components/LoginForm.tsx
```

**Rule**: If you need more than 3 levels of nesting, rethink the structure.

---

## Architecture Flow

```mermaid
graph TB
    subgraph Frontend
        P[Pages] --> F[Features]
        F --> C[Components]
        C --> UI[UI Primitives]
        F --> H[Hooks]
        F --> S[Services]
    end

    subgraph Backend
        R[Routes] --> CT[Controllers]
        CT --> SV[Services]
        SV --> M[Models]
        CT --> MW[Middleware]
    end

    S -->|HTTP/API| R
```

---

## FAQ

### Should I use `src/` or put code at the root?

Use `src/`. It separates source code from config files, making the root clean and the project more navigable.

### Barrel exports (`index.ts`) — yes or no?

Use them **sparingly** for public-facing module boundaries (e.g., `components/ui/index.ts`). Avoid deep barrel chains that create circular dependencies and slow bundling.

### Where do tests go?

**Co-located with source** for unit tests (`user.service.test.ts` next to `user.service.ts`). Separate `tests/` directory for integration and E2E tests.

### How do I handle shared code in a monorepo?

Put it in `packages/shared/`. Import via workspace aliases (e.g., `@myapp/shared`). Never copy-paste between apps.

---

## Interview Questions

1. **Why use feature-based structure over layer-based?**
   - Feature-based groups related code together, reducing context switching. When working on "auth", you open one folder. Layer-based scatters related files across controllers/, services/, models/.

2. **What is a barrel export and what are its risks?**
   - A barrel export re-exports multiple modules from an `index.ts`. Risk: circular dependencies, tree-shaking issues, and slower bundling.

3. **How would you structure a full-stack monorepo?**
   - Use `apps/` for deployable applications, `packages/` for shared code, and a workspace tool (pnpm workspaces + Turborepo) for orchestration.

4. **What's the difference between `lib/` and `utils/`?**
   - `lib/` wraps third-party libraries (API client, query client). `utils/` contains pure utility functions (formatDate, slugify).

---

## Checklist

- [ ] Using feature-based structure for projects with 5+ features
- [ ] Source code in `src/` directory
- [ ] Consistent naming conventions documented and enforced
- [ ] No files over 300 lines (split if larger)
- [ ] No folder nesting deeper than 3 levels
- [ ] Barrel exports used sparingly
- [ ] Tests co-located with source files
- [ ] Shared code in `packages/` (monorepo) or `shared/` (single repo)
- [ ] Config files at project root
- [ ] README.md in each major directory

---

## References

- [Bulletproof React](https://github.com/alan2207/bulletproof-react)
- [Next.js Project Structure](https://nextjs.org/docs/getting-started/project-structure)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
