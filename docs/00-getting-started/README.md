# Getting Started

> Everything you need to set up, structure, and run a MERN stack project from day one.

## Overview

This section covers the foundational setup every MERN developer needs before writing a single line of application code. A well-configured environment and consistent project structure prevent hours of debugging and team friction down the road.

## Documents

| Document | Description |
|----------|-------------|
| [Environment Setup](./environment-setup.md) | Install and configure Node.js, package managers, editors, and tools |
| [Project Structure](./project-structure.md) | Standard folder layouts for frontend, backend, and full-stack projects |
| [Development Workflow](./development-workflow.md) | Daily workflow, scripts, debugging, and team collaboration |

## Quick Start Decision Tree

```mermaid
flowchart TD
    A[New MERN Project] --> B{Frontend only?}
    B -->|Yes| C[Use Vite + React or Next.js]
    B -->|No| D{Full-stack?}
    D -->|Yes| E{Need SSR/SEO?}
    E -->|Yes| F[Next.js + Express API]
    E -->|No| G[Vite + React + Express API]
    D -->|No| H[Node.js + Express API only]
```

## Prerequisites

- [ ] Node.js v18+ installed
- [ ] Package manager chosen (npm, yarn, or pnpm)
- [ ] Code editor configured (VS Code recommended)
- [ ] Git installed and configured
- [ ] Database installed (MongoDB and/or PostgreSQL)
