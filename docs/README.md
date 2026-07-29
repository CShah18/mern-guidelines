# MERN Stack Engineering Documentation

> The single source of truth for MERN developers and AI coding agents.

Production-quality engineering guidelines covering JavaScript, TypeScript, React, Next.js, Node.js, Express, databases, APIs, authentication, security, testing, performance, DevOps, and more.

---

## Table of Contents

### Foundation

| Section | Description |
|---------|-------------|
| [00 — Getting Started](./00-getting-started/README.md) | Environment setup, project structure, development workflow |
| [00 — System Design](./00-system-design/README.md) | Architecture patterns, rendering strategies, scaling |
| [00 — Why (Decision Guides)](./00-why/README.md) | Why each technology exists and when to choose it |

### Core Technologies

| Section | Description |
|---------|-------------|
| [01 — JavaScript](./01-javascript/README.md) | Fundamentals, async, ES6+, closures, prototypes, modules |
| [02 — TypeScript](./02-typescript/README.md) | Type system, generics, utility types, migration |
| [03 — React](./03-react/README.md) | Hooks, state management, patterns, performance |
| [04 — Next.js](./04-nextjs/README.md) | App Router, data fetching, server components, deployment |
| [05 — Node.js](./05-node/README.md) | Event loop, streams, workers, production config |
| [06 — Express](./06-express/README.md) | Middleware, routing, validation, production hardening |

### Data & Security Layer

| Section | Description |
|---------|-------------|
| [07 — Database](./07-database/README.md) | SQL vs NoSQL, MongoDB, PostgreSQL, ORMs, indexing |
| [08 — API Design](./08-api/README.md) | REST, GraphQL, versioning, rate limiting, documentation |
| [09 — Authentication](./09-authentication/README.md) | JWT, sessions, OAuth2, RBAC, password hashing |
| [10 — Security](./10-security/README.md) | OWASP Top 10, XSS, CSRF, injection, headers |

### Quality & Deployment

| Section | Description |
|---------|-------------|
| [11 — Testing](./11-testing/README.md) | Unit, integration, E2E, mocking, TDD/BDD |
| [12 — Performance](./12-performance/README.md) | Frontend, backend, database, caching, monitoring |
| [13 — DevOps](./13-devops/README.md) | Docker, PM2, CI/CD, GitHub Actions, Nginx |

### Practices & Workflows

| Section | Description |
|---------|-------------|
| [14 — Git](./14-git/README.md) | Workflow, branching, commits, code review, hooks |
| [15 — Clean Code](./15-clean-code/README.md) | Naming, SOLID, design patterns, refactoring |
| [16 — Error Handling](./16-error-handling/README.md) | Strategy, frontend/backend errors, logging, monitoring |
| [17 — Documentation](./17-documentation/README.md) | Code docs, API docs, project docs, ADRs |
| [18 — AI Development](./18-ai-development/README.md) | AI coding agents, prompt engineering, AI-optimized docs |

### Quick Reference

| Section | Description |
|---------|-------------|
| [19 — Checklists](./19-checklists/README.md) | Setup, review, security, deployment, production readiness |
| [20 — Cheatsheets](./20-cheatsheets/README.md) | Quick-reference for JS, TS, React, Next.js, Node, Git, Docker |
| [21 — Comparisons](./21-comparisons/README.md) | React vs Next.js, SQL vs NoSQL, REST vs GraphQL, and more |

---

## How to Use This Repository

### For Developers
1. Start with [00 — Getting Started](./00-getting-started/README.md) for environment setup
2. Read the [00 — Why](./00-why/README.md) guides to understand technology choices
3. Dive into specific technology sections as needed
4. Use [Checklists](./19-checklists/README.md) before deployments and code reviews
5. Reference [Cheatsheets](./20-cheatsheets/README.md) for quick syntax lookup

### For AI Coding Agents
- Every document uses **predictable headings** for reliable parsing
- Sections include **checklists** and **decision trees** for automated reasoning
- **FAQ** sections answer common questions in a structured format
- **Bad vs Good** code examples provide clear pattern matching

### For Tech Leads & Managers
1. Use [System Design](./00-system-design/README.md) for architecture decisions
2. Reference [Comparisons](./21-comparisons/README.md) for technology selection
3. Use [Checklists](./19-checklists/README.md) as team process gates
4. Share [Clean Code](./15-clean-code/README.md) standards with the team

---

## Document Structure

Every document in this repository follows a consistent template:

```
# Topic Title
> One-line summary

## Purpose
## Why It Exists
## Problems It Solves
## How It Works
## Bad vs Good Examples
## When to Use / When Not to Use
## Alternatives & Trade-offs
## Production Examples
## Architecture (Mermaid diagrams)
## Performance Considerations
## Security Considerations
## Debugging Tips
## FAQ
## Interview Questions
## Checklist
## References
```

---

## Contributing

1. Follow the document template above
2. Include real-world examples, not toy code
3. Explain WHY, not just HOW
4. Add Mermaid diagrams for complex concepts
5. Keep headings predictable for AI agent consumption
