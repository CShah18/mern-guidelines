# Express Project Structure & Linting

> Organizing your Node.js backend and enforcing code quality.

## 1. Project Structure (Feature-Based)

As applications grow, organizing files by their layer (e.g., putting all 50 controllers in a `controllers/` folder) becomes an anti-pattern. Instead, **group your code by feature**.

This makes the codebase highly discoverable. If you need to work on authentication, you open one folder.

```text
server/
├── src/
│   ├── config/                # Environment variables, DB connections
│   ├── features/              # Feature modules
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.schema.ts # Zod validation
│   │   │   └── auth.types.ts
│   │   ├── users/
│   │   │   ├── user.controller.ts
│   │   │   ├── user.service.ts
│   │   │   └── user.routes.ts
│   ├── middleware/            # Global Express middleware
│   │   ├── errorHandler.ts
│   │   └── requireAuth.ts
│   ├── shared/                # Code shared across multiple features
│   │   ├── errors/
│   │   │   └── AppError.ts
│   │   └── utils/
│   │       └── logger.ts
│   ├── app.ts                 # Express app setup (middleware + routes)
│   └── server.ts              # HTTP server entry point (`app.listen()`)
├── prisma/                    # Database schema and migrations
├── .env
├── package.json
└── tsconfig.json
```

### The Architecture Flow

1. **Routes** (`user.routes.ts`): Define the HTTP endpoints (e.g., `router.get('/', ...)`).
2. **Controllers** (`user.controller.ts`): Extract parameters from `req`, call the service layer, and send the HTTP `res`.
3. **Services** (`user.service.ts`): The core business logic and database interactions. (Never pass `req` or `res` into the service layer!).

## 2. Linting (ESLint for Node.js)

Your backend should have strict linting to catch runtime errors (especially common in Node.js, like unhandled promises or unused variables) before they crash your server.

### Recommended `.eslintrc.json`

Since this is a backend environment, we don't need React plugins, but we do want strict TypeScript rules.

```json
{
  "env": {
    "node": true,
    "es2022": true
  },
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:@typescript-eslint/recommended-requiring-type-checking",
    "prettier"
  ],
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "ecmaVersion": "latest",
    "sourceType": "module",
    "project": "./tsconfig.json"
  },
  "plugins": ["@typescript-eslint"],
  "rules": {
    "no-console": "warn",
    "@typescript-eslint/no-unused-vars": [
      "error",
      { "argsIgnorePattern": "^_" }
    ],
    "@typescript-eslint/no-floating-promises": "error",
    "@typescript-eslint/no-misused-promises": "error",
    "@typescript-eslint/require-await": "warn"
  }
}
```

### Key Rules Explained:

- `no-console`: Forces you to use a proper structured logger (like Pino/Winston) instead of `console.log`.
- `no-floating-promises`: **Crucial for Express!** If you call an async function without `await` or `.catch()`, Node.js might crash or swallow the error. This rule prevents that.
- `no-misused-promises`: Prevents passing an async function into an Express route without proper error handling wrappers.

## 3. Formatting (Prettier)

Just like the frontend, your backend should use Prettier. Run it on a pre-commit hook (using Husky and lint-staged) to ensure all code pushed to GitHub is perfectly formatted.

```bash
npm install -D prettier eslint-config-prettier
```

```json
// .prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "printWidth": 100,
  "trailingComma": "all"
}
```

## 4. TypeScript Configuration

Your `tsconfig.json` should be strict.

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "tests", "**/*.test.ts"]
}
```

_(Note: `NodeNext` is the modern standard for resolving ESM and CJS modules correctly in Node.js >= 16)._
