# Environment Setup

> A complete guide to configuring your development environment for MERN stack development.

## Purpose

A properly configured development environment eliminates "works on my machine" problems, ensures consistent behavior across team members, and reduces friction when onboarding new developers.

## Why It Matters

- **Consistency**: Every developer works with the same tool versions
- **Productivity**: Proper tooling catches errors before they ship
- **Reproducibility**: Projects build the same way everywhere
- **Security**: Up-to-date tools include security patches

---

## Node.js Installation

### Why Node.js Version Management Matters

Different projects may require different Node.js versions. Using a version manager prevents conflicts and makes switching between projects seamless.

### Recommended: Use nvm (Node Version Manager)

```bash
# Install nvm (Linux/macOS)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# Reload shell
source ~/.bashrc  # or ~/.zshrc

# Install latest LTS
nvm install --lts

# Use a specific version
nvm install 20
nvm use 20

# Set default
nvm alias default 20
```

### Alternative: Use fnm (Fast Node Manager)

```bash
# Install fnm
curl -fsSL https://fnm.vercel.app/install | bash

# Install and use Node.js
fnm install 20
fnm use 20
fnm default 20
```

### Verify Installation

```bash
node --version   # v20.x.x
npm --version    # 10.x.x
```

### .nvmrc File

Always include a `.nvmrc` file in your project root:

```
20
```

This allows any developer to run `nvm use` and get the correct Node.js version.

---

## Package Managers

### Comparison

| Feature | npm | Yarn | pnpm |
|---------|-----|------|------|
| Speed | Moderate | Fast | Fastest |
| Disk usage | High | High | Low (hard links) |
| Monorepo support | Workspaces | Workspaces | Best |
| Lock file | package-lock.json | yarn.lock | pnpm-lock.yaml |
| Strictness | Relaxed | Moderate | Strict |
| Built-in | Yes (with Node) | No | No |

### Recommendation

- **Solo/Small projects**: npm (zero setup)
- **Team projects**: pnpm (strict, fast, disk-efficient)
- **Monorepos**: pnpm (best workspace support)

### pnpm Setup

```bash
# Install pnpm
npm install -g pnpm

# Or via corepack (recommended)
corepack enable
corepack prepare pnpm@latest --activate

# Verify
pnpm --version
```

### Lock File Rules

> **CRITICAL**: Never delete lock files. Never mix lock files. Commit your lock file to git.

```gitignore
# .gitignore — do NOT ignore lock files
# ❌ package-lock.json
# ❌ yarn.lock
# ❌ pnpm-lock.yaml
```

---

## Code Editor — VS Code

### Why VS Code

- Free and open source
- Massive extension ecosystem
- Built-in terminal, Git, and debugging
- Industry standard for JavaScript/TypeScript development

### Essential Extensions

| Extension | Purpose |
|-----------|---------|
| ESLint | Linting JavaScript/TypeScript |
| Prettier | Code formatting |
| TypeScript Importer | Auto-import TypeScript modules |
| Error Lens | Inline error display |
| GitLens | Git blame and history |
| Thunder Client | API testing |
| Prisma | Prisma schema support |
| ES7+ React Snippets | React code snippets |
| MongoDB for VS Code | MongoDB query support |
| Docker | Docker file support |

### Workspace Settings

Create `.vscode/settings.json` in your project:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit",
    "source.organizeImports": "explicit"
  },
  "typescript.preferences.importModuleSpecifier": "relative",
  "typescript.suggest.autoImports": true,
  "files.eol": "\n",
  "files.trimTrailingWhitespace": true,
  "files.insertFinalNewline": true
}
```

### Recommended Extensions File

Create `.vscode/extensions.json`:

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "prisma.prisma",
    "mongodb.mongodb-vscode",
    "ms-azuretools.vscode-docker"
  ]
}
```

---

## ESLint Configuration

### Why ESLint

ESLint catches bugs, enforces coding standards, and prevents common mistakes before code reaches review.

### Setup (Flat Config — ESLint 9+)

```bash
npm init @eslint/config@latest
```

### Example `eslint.config.js`

```javascript
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';

export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
    },
    rules: {
      'no-console': 'warn',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  {
    ignores: ['node_modules/', 'dist/', 'build/', '.next/'],
  },
];
```

---

## Prettier Configuration

### Why Prettier

Prettier eliminates all style debates. The entire team formats code identically, making diffs clean and reviews focused on logic.

### Setup

```bash
npm install -D prettier eslint-config-prettier
```

### `.prettierrc`

```json
{
  "semi": true,
  "trailingComma": "all",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "endOfLine": "lf",
  "arrowParens": "always",
  "bracketSpacing": true
}
```

### `.prettierignore`

```
node_modules/
dist/
build/
.next/
coverage/
pnpm-lock.yaml
package-lock.json
```

---

## Git Configuration

### Global Config

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
git config --global core.autocrlf input
git config --global pull.rebase true
```

### `.gitignore` (MERN Project)

```gitignore
# Dependencies
node_modules/

# Build outputs
dist/
build/
.next/
out/

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/*
!.vscode/settings.json
!.vscode/extensions.json
.idea/

# OS
.DS_Store
Thumbs.db

# Testing
coverage/

# Logs
*.log
npm-debug.log*

# Misc
*.tsbuildinfo
```

### `.editorconfig`

```ini
root = true

[*]
indent_style = space
indent_size = 2
end_of_line = lf
charset = utf-8
trim_trailing_whitespace = true
insert_final_newline = true

[*.md]
trim_trailing_whitespace = false
```

---

## Database Setup

### MongoDB

```bash
# Using Docker (recommended)
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  -v mongodb_data:/data/db \
  mongo:7

# Verify
mongosh --host localhost --port 27017
```

### PostgreSQL

```bash
# Using Docker (recommended)
docker run -d \
  --name postgres \
  -p 5432:5432 \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=myapp \
  -v pgdata:/var/lib/postgresql/data \
  postgres:16

# Verify
psql -h localhost -U admin -d myapp
```

### Why Docker for Databases

- **Isolation**: Database doesn't pollute your system
- **Reproducibility**: Same version across all machines
- **Easy reset**: Delete container and start fresh
- **Multi-version**: Run different versions side by side

---

## Environment Variables

### `.env` File Structure

```bash
# .env.example — commit this file
# .env        — NEVER commit this file

# Application
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=mongodb://admin:password@localhost:27017/myapp
# DATABASE_URL=postgresql://admin:password@localhost:5432/myapp

# Authentication
JWT_SECRET=your-secret-key-here
JWT_EXPIRY=7d

# External Services
REDIS_URL=redis://localhost:6379
```

### Rules

1. **Never** commit `.env` files
2. **Always** commit `.env.example` with placeholder values
3. **Use** a validation library (zod, joi) to validate env vars at startup
4. **Fail fast**: App should crash if required env vars are missing

### Env Validation with Zod

```typescript
// src/config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRY: z.string().default('7d'),
});

export const env = envSchema.parse(process.env);
```

---

## Debugging Tips

- **Node.js won't install**: Check your shell config loaded nvm (`source ~/.bashrc`)
- **Permission errors with npm**: Never use `sudo npm`. Use nvm or fix npm permissions
- **Port already in use**: `lsof -i :3000` then `kill -9 <PID>`
- **MongoDB won't connect**: Check if Docker container is running: `docker ps`
- **ESLint conflicts with Prettier**: Ensure `eslint-config-prettier` is last in your config

---

## FAQ

### Should I use npm, yarn, or pnpm?

Use **pnpm** for team projects (strict, fast, disk-efficient). Use **npm** for solo projects or tutorials. Avoid mixing package managers in one project.

### Do I need Docker?

Not strictly required, but **strongly recommended** for databases and production parity. It eliminates "works on my machine" problems.

### Which Node.js version should I use?

Always use the **latest LTS version** (even-numbered releases). As of 2025, that's Node.js 20 or 22.

### Should I use TypeScript from the start?

**Yes.** The overhead is minimal and the benefits (type safety, better IDE support, fewer runtime errors) compound over time. See [02 — TypeScript](../02-typescript/README.md).

---

## Interview Questions

1. **What is nvm and why would you use it?**
   - nvm is Node Version Manager. It allows running multiple Node.js versions on one machine, essential when working on projects with different version requirements.

2. **What's the difference between `dependencies` and `devDependencies`?**
   - `dependencies` are needed at runtime (express, react). `devDependencies` are needed only during development (eslint, jest, typescript).

3. **Why should you never commit `.env` files?**
   - They contain secrets (API keys, database passwords). Committing them exposes credentials in version control history, even if deleted later.

4. **What does `"type": "module"` do in package.json?**
   - It tells Node.js to treat `.js` files as ES modules (using `import/export`) instead of CommonJS (`require/module.exports`).

---

## Checklist

- [ ] Node.js LTS installed via nvm/fnm
- [ ] `.nvmrc` file in project root
- [ ] Package manager chosen and documented
- [ ] Lock file committed to Git
- [ ] VS Code configured with essential extensions
- [ ] `.vscode/settings.json` committed
- [ ] ESLint configured and running
- [ ] Prettier configured and running
- [ ] `.gitignore` includes all necessary patterns
- [ ] `.editorconfig` present
- [ ] `.env.example` committed with placeholder values
- [ ] `.env` added to `.gitignore`
- [ ] Environment variables validated at startup
- [ ] Database running (Docker recommended)

---

## References

- [Node.js Downloads](https://nodejs.org/)
- [nvm GitHub](https://github.com/nvm-sh/nvm)
- [pnpm Documentation](https://pnpm.io/)
- [ESLint Flat Config](https://eslint.org/docs/latest/use/configure/configuration-files-new)
- [Prettier Options](https://prettier.io/docs/en/options.html)
