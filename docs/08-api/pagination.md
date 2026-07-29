# Pagination Strategies

> Managing large datasets in API responses efficiently.

Returning 1,000,000 users in a single API request will crash your server and the client's browser. Pagination is mandatory for collections.

## 1. Offset-Based Pagination

The most common and easiest to implement approach. Uses `page` and `limit` (or `skip` and `take`).

### How it works
Client requests: `GET /users?page=2&limit=10`

```typescript
// Prisma Implementation
const page = parseInt(req.query.page) || 1;
const limit = parseInt(req.query.limit) || 10;
const skip = (page - 1) * limit;

const [users, totalCount] = await prisma.$transaction([
  prisma.user.findMany({ skip, take: limit }),
  prisma.user.count()
]);

res.json({
  data: users,
  meta: {
    page,
    limit,
    total: totalCount,
    totalPages: Math.ceil(totalCount / limit)
  }
});
```

### The Problems with Offset Pagination
1. **Performance**: In databases, `OFFSET 10000` means the database must compute and skip the first 10,000 rows. It gets significantly slower on deep pages.
2. **Inconsistent Data**: If an item is added to page 1 while the user is viewing page 1, when they click "Page 2", the last item of page 1 is pushed to page 2. The user sees a duplicate item.

**Best for**: Admin dashboards, tables with static data, and apps where users jump directly to specific pages (e.g., clicking "Page 5").

---

## 2. Cursor-Based Pagination (Keyset Pagination)

The modern, highly performant approach used by infinite scrolling apps (Twitter, Facebook).

### How it works
Instead of "skip 20 items", it says "give me 10 items *after* this specific item ID".

Client requests: `GET /users?limit=10`
Next request: `GET /users?limit=10&cursor=user_abc123`

```typescript
// Prisma Implementation
const limit = parseInt(req.query.limit) || 10;
const cursor = req.query.cursor;

const users = await prisma.user.findMany({
  take: limit + 1, // Fetch one extra to check if there's a next page
  cursor: cursor ? { id: cursor } : undefined,
  skip: cursor ? 1 : 0, // Skip the cursor itself
  orderBy: { id: 'asc' } // Must be ordered by a unique, sequential field!
});

let nextCursor = null;
if (users.length > limit) {
  const nextItem = users.pop(); // Remove the extra item
  nextCursor = nextItem.id;
}

res.json({
  data: users,
  meta: {
    nextCursor
  }
});
```

### The Pros & Cons
**Pros**: 
- O(1) performance. Fetching the 1,000,000th page is just as fast as the 1st page because it uses an index lookup.
- No duplicate items if data is inserted/deleted between requests.

**Cons**: 
- You cannot jump to a specific page (no "Go to page 5"). You can only go "next" or "previous".
- Requires a unique, sequentially ordered column (like an auto-incrementing ID or a timestamp + ID tiebreaker).

**Best for**: Infinite scroll feeds, massive datasets, real-time data streams.

## Interview Questions

1. **Why is OFFSET pagination slow for large datasets?** — To satisfy an `OFFSET 100000 LIMIT 10` query, the database must retrieve and discard 100,000 rows before returning the 10 rows you actually want. This requires significant CPU and memory.

2. **How does cursor pagination prevent duplicate items during infinite scrolling?** — Because it relies on a specific marker (e.g., "give me items older than ID #45"), if ID #50 is inserted at the top of the feed, it doesn't shift the positions of the data below the cursor. Offset pagination relies on absolute positions, which change when data is inserted above.

## Checklist

- [ ] Used Offset pagination for UI tables that require page numbers
- [ ] Used Cursor pagination for infinite scroll or mobile app feeds
- [ ] Included standard metadata (`total`, `page`, `nextCursor`) in API responses
- [ ] Set sensible maximum limits (e.g., `take = Math.min(requestedLimit, 100)`) to prevent abuse

## References
- [Prisma Pagination Guide](https://www.prisma.io/docs/concepts/components/prisma-client/pagination)
- [Slack Engineering: Cursor Pagination](https://slack.engineering/evolving-api-pagination-at-slack/)
