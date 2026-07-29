# TypeScript Migration Guide

> Incrementally migrating a JavaScript project to TypeScript without stopping development.

## Strategy: Gradual Migration

Never attempt a big-bang migration. Instead, migrate file by file while keeping the project running.

## Step-by-Step

### 1. Install TypeScript

```bash
npm install -D typescript @types/node @types/react @types/express
npx tsc --init
```

### 2. Configure tsconfig.json for Coexistence

```json
{
  "compilerOptions": {
    "strict": false,           // Start lenient, tighten later
    "allowJs": true,           // Allow .js files
    "checkJs": false,          // Don't type-check JS files yet
    "outDir": "dist",
    "rootDir": "src",
    "esModuleInterop": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "target": "ES2022"
  },
  "include": ["src"]
}
```

### 3. Rename Files Gradually

```bash
# Start with utility files (fewest dependencies)
mv src/utils/format.js src/utils/format.ts
mv src/utils/validation.js src/utils/validation.ts

# Then services
mv src/services/user.service.js src/services/user.service.ts

# Then components
mv src/components/Button.jsx src/components/Button.tsx
```

### 4. Migration Priority

```mermaid
flowchart LR
    A[1. Config files] --> B[2. Utility functions]
    B --> C[3. Types/Interfaces]
    C --> D[4. Services/API]
    D --> E[5. Components]
    E --> F[6. Pages/Routes]
```

### 5. Tighten Strictness Over Time

```json
// Phase 1: Allow everything
{ "strict": false, "allowJs": true }

// Phase 2: Enable noImplicitAny
{ "noImplicitAny": true }

// Phase 3: Enable strict null checks
{ "strictNullChecks": true }

// Phase 4: Full strict mode
{ "strict": true, "noUncheckedIndexedAccess": true }
```

## Common Migration Patterns

```typescript
// Gradually type a function
// Before (JS)
function getUser(id) {
  return fetch(`/api/users/${id}`).then(res => res.json());
}

// After (TS)
interface User {
  id: string;
  name: string;
  email: string;
}

async function getUser(id: string): Promise<User | null> {
  const res = await fetch(`/api/users/${id}`);
  if (!res.ok) return null;
  return res.json();
}
```

## Checklist

- [ ] TypeScript installed alongside JavaScript
- [ ] `allowJs: true` in tsconfig.json
- [ ] Utility files migrated first
- [ ] Shared types/interfaces created
- [ ] Strictness increased incrementally
- [ ] CI passes at every step

## References

- [TypeScript Migration Guide](https://www.typescriptlang.org/docs/handbook/migrating-from-javascript.html)
