# REST vs GraphQL vs tRPC

> Choosing the right API paradigm for your application's needs.

## 1. REST (Representational State Transfer)

The industry standard. Uses standard HTTP methods (GET, POST, PUT, DELETE) and treats everything as a resource (e.g., `/users`, `/posts`).

**Pros:**
- Universally understood.
- Highly cacheable (uses HTTP caching natively).
- Excellent tooling and observability.
- Loose coupling between client and server.

**Cons:**
- **Over-fetching**: Getting a whole user object when you only need the name.
- **Under-fetching (N+1)**: Needing to hit `/users/1` and then `/users/1/posts`.
- Requires maintaining API documentation (Swagger/OpenAPI).

**Best for:** Public APIs, B2B services, microservices communication, and standard web apps.

---

## 2. GraphQL

Created by Facebook to solve REST's over/under-fetching problems. Exposes a single endpoint (`/graphql`). The client sends a query specifying exactly the shape of the data it wants.

**Pros:**
- Solves over-fetching and under-fetching.
- Strongly typed schema (acts as self-documenting API).
- Rapid frontend iteration (frontend devs don't need backend devs to add a new REST endpoint just for one new field).

**Cons:**
- High learning curve and setup complexity.
- Difficult to cache at the network layer (everything is a POST request to one endpoint).
- Prone to severe performance issues if not careful (N+1 queries require DataLoaders).
- Difficult rate-limiting (a single query could request the entire database).

**Best for:** Highly complex mobile apps, unified graphs over multiple microservices, and applications where payload size is critical.

---

## 3. tRPC (TypeScript Remote Procedure Call)

A modern approach exclusively for TypeScript full-stack mono-repos (like Next.js). You export types from your backend functions and import them directly in your frontend.

```typescript
// Backend (tRPC Router)
export const appRouter = router({
  getUser: publicProcedure
    .input(z.string())
    .query(async ({ input }) => {
      return db.user.findById(input);
    }),
});
```

```tsx
// Frontend (React)
// Fully type-safe! `user` has the exact type returned by the backend.
const { data: user } = trpc.getUser.useQuery("123"); 
```

**Pros:**
- **Zero-setup end-to-end type safety**.
- No code generation required (unlike GraphQL).
- Incredible developer experience.

**Cons:**
- Only works if both frontend and backend are TypeScript.
- Requires a monorepo setup (or publishing types as an npm package).
- Not suitable for public-facing APIs (use REST/GraphQL for third parties).

**Best for:** Next.js apps, internal tools, and tight-knit TypeScript full-stack teams.

## Decision Matrix

```mermaid
flowchart TD
    A[New API] --> B{Are frontend and backend<br/>both TypeScript in a monorepo?}
    B -->|Yes| C{Is this a public API for<br/>third-party developers?}
    B -->|No| D{Are clients requesting wildly<br/>different data shapes?}
    
    C -->|No| E[tRPC]
    C -->|Yes| F[REST / OpenAPI]
    
    D -->|Yes| G[GraphQL]
    D -->|No| F
```

## Interview Questions

1. **What are the main drawbacks of REST?** — Over-fetching (downloading more data than needed) and under-fetching (requiring multiple round trips to fetch related data).

2. **How does GraphQL solve the N+1 problem?** — It doesn't inherently; it actually makes it worse by default because each field resolves independently. To solve it in GraphQL, you must use a utility like `DataLoader` to batch and deduplicate database requests.

3. **What makes tRPC different from GraphQL?** — GraphQL relies on a schema and code generation. tRPC relies on TypeScript's type inference. tRPC shares the actual TypeScript types between backend and frontend without any build step, but only works if both ends use TypeScript.

## References
- [GraphQL Documentation](https://graphql.org/)
- [tRPC Documentation](https://trpc.io/)
- [REST API Best Practices](https://stackoverflow.blog/2020/03/02/best-practices-for-rest-api-design/)
