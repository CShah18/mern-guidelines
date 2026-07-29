# Why — Technology Decision Guides

> Understand WHY each technology in the MERN stack exists, what problems it solves, and when to choose it.

## Overview

Every technology choice should be intentional. These guides help developers and architects make informed decisions by explaining not just what a technology does, but why it exists, what alternatives are available, and the trade-offs of each choice.

## Documents

| Document | One-Line Summary |
|----------|-----------------|
| [Why React](./why-react.md) | Why React dominates frontend development |
| [Why Next.js](./why-nextjs.md) | When you need more than a SPA |
| [Why Node.js](./why-nodejs.md) | JavaScript on the server and when it makes sense |
| [Why Express](./why-express.md) | The minimalist web framework and its place in 2025 |
| [Why MongoDB](./why-mongodb.md) | When document databases are the right choice |
| [Why PostgreSQL](./why-postgresql.md) | The world's most advanced open-source relational database |
| [Why Prisma](./why-prisma.md) | Type-safe database access for TypeScript |
| [Why Sequelize](./why-sequelize.md) | The battle-tested Node.js ORM |
| [Why Mongoose](./why-mongoose.md) | Schema validation and modeling for MongoDB |
| [Why TypeScript](./why-typescript.md) | Adding types to JavaScript and why it's worth it |

## Decision Matrix

```mermaid
flowchart TD
    A[New Project] --> B{Need SSR/SEO?}
    B -->|Yes| C[Next.js]
    B -->|No| D[React + Vite]

    A --> E{Database Type?}
    E -->|Structured/Relational| F[PostgreSQL]
    E -->|Flexible/Document| G[MongoDB]

    F --> H{ORM?}
    H -->|Type-safe, modern| I[Prisma]
    H -->|Mature, full-featured| J[Sequelize]

    G --> K[Mongoose]
```
