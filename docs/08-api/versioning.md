# API Versioning

> Managing breaking changes without disrupting existing clients.

Once a public API is deployed and used by third parties (or mobile apps that users haven't updated), you cannot simply change the structure of the data or the URL paths. Doing so is a **breaking change** and will crash client applications.

## What Constitutes a Breaking Change?

**Breaking (Requires Versioning):**
- Renaming or deleting a field in a response.
- Changing the data type of a field (e.g., from `string` to `number`).
- Adding a new *required* field to a request payload.
- Changing the URL path.
- Changing the required authentication method.

**Non-Breaking (Safe to deploy):**
- Adding a new endpoint.
- Adding a new *optional* field to a request payload.
- Adding a new field to a response payload (clients should ignore unknown fields).

## Strategies for API Versioning

### 1. URI Routing (The Most Common)

Include the version number directly in the URL path.

**Pros:** Extremely visible, easy to route in Express, easy for clients to use.
**Cons:** Violates strict REST principles (a URL should represent a resource, not a version).

```typescript
// Express implementation
app.use('/api/v1/users', v1UserRoutes);
app.use('/api/v2/users', v2UserRoutes);
```

### 2. Header Versioning (Content Negotiation)

Clients specify the version in an HTTP header (often `Accept` or a custom header).

**Pros:** Preserves clean URLs (`/api/users`). Strictly follows REST principles.
**Cons:** Harder to test in a browser (requires setting headers).

```typescript
// Client request
// GET /api/users
// Accept-Version: v2

// Express implementation
app.get('/api/users', (req, res) => {
  const version = req.header('Accept-Version') || 'v1';
  
  if (version === 'v2') return v2UserController.getUsers(req, res);
  return v1UserController.getUsers(req, res);
});
```

### 3. Query Parameter Versioning

Include the version as a query string.

**Pros:** Easy to test in browser.
**Cons:** Clutters URLs.

```
GET /api/users?version=2
```

## How to Maintain Multiple Versions

You do not want to duplicate your entire codebase for every version.

1. **Route to different Controllers**: Have a `v1/user.controller.ts` and a `v2/user.controller.ts`.
2. **Share the Service layer**: Both controllers should call the same `user.service.ts`.
3. **Map the data at the edge**: The `v1` controller is responsible for taking the modern data from the service and mangling it into the legacy shape expected by `v1` clients.

```typescript
// controllers/v1/user.controller.ts
export const getUser = async (req, res) => {
  // Service always returns the latest DB representation
  const user = await userService.getUser(req.params.id);
  
  // v1 clients expect 'fullName', but the DB now uses 'firstName' and 'lastName'
  const v1User = {
    id: user.id,
    fullName: `${user.firstName} ${user.lastName}`, // Mangling data for backward compatibility
  };
  
  res.json(v1User);
};
```

## Deprecation Lifecycle

When introducing `v2`, you cannot immediately delete `v1`.

1. **Announce**: Inform consumers that `v2` is available and `v1` is deprecated.
2. **Monitor**: Track usage logs for `v1` endpoints.
3. **Warn**: Add a `Deprecation` header to `v1` responses (e.g., `Deprecation: @11-11-2025`).
4. **Sunset**: Once usage drops near zero, remove the `v1` code.

## Interview Questions

1. **Why should you avoid adding a new required field to a POST request without bumping the version?** — Because existing clients (like older versions of a mobile app) don't know about the new field. When they make a POST request, they will omit the field, fail validation, and the app will break for those users.

2. **Is adding a new field to a JSON response a breaking change?** — No. Well-designed clients should simply ignore fields they don't recognize. However, renaming an existing field is a breaking change because the client will look for the old name and find `undefined`.

## Checklist

- [ ] API routes prefix with `/api/v1`
- [ ] Breaking changes trigger a new version (`v2`), rather than breaking `v1`
- [ ] Shared business logic (Services) is independent of API versions
- [ ] Deprecation headers are used when phasing out old versions

## References
- [Stripe API Versioning (Industry Standard)](https://stripe.com/blog/api-versioning)
