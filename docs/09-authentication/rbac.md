# Role-Based Access Control (RBAC)

> Managing who can do what within your application.

Authentication verifies identity (Who are you?). **Authorization** verifies permissions (Are you allowed to do this?).

## 1. Simple RBAC (String Roles)

The simplest approach is adding a `role` string to your User model.

```typescript
// Schema
enum Role {
  USER,
  MODERATOR,
  ADMIN
}

// User Model: { id: 1, name: "John", role: "ADMIN" }
```

### Express Implementation

```typescript
// middleware/requireRole.ts
export const requireRole = (allowedRoles: string[]) => {
  return (req, res, next) => {
    const userRole = req.user.role;
    
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    
    next();
  };
};

// Route
app.delete(
  '/api/users/:id', 
  requireAuth, 
  requireRole(['ADMIN']), 
  userController.deleteUser
);
```

**Pros:** Extremely easy to implement.
**Cons:** Inflexible. If you want "Moderators" to delete comments but not users, you have to hardcode `['ADMIN', 'MODERATOR']` on the comment route and `['ADMIN']` on the user route. If requirements change, you must change code everywhere.

---

## 2. Granular Permissions (The Better Way)

Instead of checking if a user *is* a role, check if the user *has a permission*. Roles are simply collections of permissions.

### Define Permissions

```typescript
// config/roles.ts
export const PERMISSIONS = {
  USERS_READ: 'users:read',
  USERS_WRITE: 'users:write',
  USERS_DELETE: 'users:delete',
  POSTS_READ: 'posts:read',
  POSTS_WRITE: 'posts:write',
};

// Map roles to permissions
export const ROLE_PERMISSIONS = {
  USER: [
    PERMISSIONS.POSTS_READ
  ],
  MODERATOR: [
    PERMISSIONS.POSTS_READ,
    PERMISSIONS.POSTS_WRITE,
    PERMISSIONS.USERS_READ
  ],
  ADMIN: [
    // Admins get everything
    ...Object.values(PERMISSIONS)
  ]
};
```

### Express Implementation

```typescript
// middleware/requirePermission.ts
export const requirePermission = (requiredPermission: string) => {
  return (req, res, next) => {
    const userRole = req.user.role;
    const userPermissions = ROLE_PERMISSIONS[userRole];
    
    if (!userPermissions.includes(requiredPermission)) {
      return res.status(403).json({ error: 'Forbidden: Missing permission' });
    }
    
    next();
  };
};

// Route - Decoupled from roles!
app.delete(
  '/api/users/:id', 
  requireAuth, 
  requirePermission(PERMISSIONS.USERS_DELETE), 
  userController.deleteUser
);
```

---

## 3. Attribute-Based Access Control (ABAC) / Resource Ownership

Sometimes permissions depend on *who owns the resource*. A regular user has the `POSTS_WRITE` permission, but they should only be able to edit *their own* posts, not someone else's.

This check usually happens in the Controller or Service layer, not middleware, because you need to fetch the resource from the database first to check its owner.

```typescript
// controllers/post.controller.ts
export const updatePost = async (req, res) => {
  const post = await db.posts.findById(req.params.id);
  
  if (!post) return res.status(404).json({ error: 'Not found' });
  
  // ABAC Check: Is the user the author? Or are they an Admin?
  if (post.authorId !== req.user.id && req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'You can only edit your own posts' });
  }
  
  // Proceed with update...
};
```

*(For very complex applications, consider libraries like CASL (casl.js.org) for managing these rules).*

## Interview Questions

1. **What is the difference between Authentication (401) and Authorization (403)?** — Authentication (401 Unauthorized) means "I don't know who you are" (e.g., missing or invalid token). Authorization (403 Forbidden) means "I know who you are, but you aren't allowed to do this" (e.g., standard user trying to access an admin panel).

2. **Why are granular permissions better than hardcoded roles in routes?** — It decouples your business requirements from your route definitions. If the business decides Moderators should now be able to delete users, you only change the `ROLE_PERMISSIONS` configuration object, rather than searching through hundreds of route files to add `'MODERATOR'` to the arrays.

## Checklist

- [ ] HTTP 403 returned for authorization failures (not 401)
- [ ] Route-level middleware used to protect endpoints based on permissions
- [ ] Resource ownership (ABAC) verified in the controller/service before mutations
- [ ] Permissions defined as constants to avoid typos

## References
- [CASL - Isomorphic Authorization](https://casl.js.org/)
- [Auth0 RBAC Guide](https://auth0.com/docs/manage-users/access-control/rbac)
