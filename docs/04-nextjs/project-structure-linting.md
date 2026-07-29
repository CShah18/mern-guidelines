# Next.js Project Structure & Linting

> Organizing your codebase and enforcing quality standards in Next.js.

## 1. Project Structure (App Router)

### `src` Directory vs Root
Next.js supports putting your `app` directory at the root (`/app`) or inside a `src` directory (`/src/app`). 

**Recommendation:** Always use `src/app`. This separates your application code from configuration files (like `next.config.js`, `tailwind.config.ts`, `.eslintrc.json`, `package.json`), keeping the root directory clean and manageable.

### Scalable Folder Layout
A robust, feature-driven Next.js structure for full-stack apps:

```text
src/
├── app/                  # Routing and Pages (Next.js specific)
│   ├── (auth)/           # Route groups (doesn't affect URL, e.g. /login)
│   ├── api/              # Route Handlers (backend API endpoints)
│   ├── layout.tsx        # Root layout (HTML, Body)
│   └── page.tsx          # Root page (/)
├── components/           # Shared, dumb UI components
│   ├── ui/               # Base components (Button, Input, Modal)
│   └── layout/           # Shared layout components (Navbar, Footer, Sidebar)
├── features/             # Feature-driven architecture (smart components & logic)
│   ├── dashboard/        # Dashboard specific components, hooks, local api calls
│   └── profile/          # Profile specific logic
├── hooks/                # Global custom hooks (e.g., useMediaQuery)
├── lib/                  # Third-party library initializations (Prisma, Axios)
├── types/                # Global TypeScript definitions
└── utils/                # Pure helper functions (formatDate, cn)
```

## 2. Linting (Next.js Core Web Vitals)

Next.js provides an integrated ESLint experience out of the box (`next lint`). 

It includes the `eslint-config-next` plugin, which catches Next.js specific issues that directly affect performance and SEO. For example:
- ❌ Warns if you use a standard `<img>` tag instead of `<Image>` (Unoptimized LCP)
- ❌ Warns if you use a standard `<a>` tag instead of `<Link>` (Full page reloads)
- ❌ Warns about synchronous external scripts blocking the main thread

### Recommended `.eslintrc.json`
For a Next.js app, your linting configuration should enforce Next.js rules, strict TypeScript rules, and disable formatting rules that conflict with Prettier.

```json
{
  "extends": [
    "next/core-web-vitals", 
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "prettier"
  ],
  "plugins": ["@typescript-eslint"],
  "rules": {
    "no-unused-vars": "off",
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "react/no-unescaped-entities": "off",
    "react-hooks/exhaustive-deps": "warn"
  }
}
```

## 3. Formatting (Prettier & Tailwind)

Always use Prettier in conjunction with ESLint. If you are using Tailwind CSS (which is highly recommended for Next.js), you MUST use the official Prettier plugin to automatically sort your utility classes. This prevents messy, unreadable class strings and merge conflicts.

```bash
npm install -D prettier eslint-config-prettier prettier-plugin-tailwindcss
```

```json
// .prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

## 4. Backend & Frontend in a Monorepo

If you are building a classic MERN app with a separate Express backend (instead of using Next.js API routes), you should use a Monorepo tool like **Turborepo** or **pnpm workspaces**.

### Monorepo Structure
```text
project-root/
├── apps/
│   ├── web/                     # Next.js Frontend
│   └── api/                     # Express Backend
├── packages/
│   ├── eslint-config/           # Shared ESLint rules
│   ├── typescript-config/       # Shared tsconfig.json base
│   └── shared-types/            # Shared interfaces (e.g., User, Product)
├── package.json
└── turbo.json
```

**Why do this?** By sharing an `eslint-config` package across the workspace, you guarantee that your Express backend and your Next.js frontend adhere to the exact same formatting, naming, and quality standards. You can also share Zod validation schemas and TypeScript interfaces between the frontend and backend, ensuring absolute type safety across the network boundary.
