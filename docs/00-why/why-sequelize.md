# Why Sequelize

> Sequelize is a mature, feature-rich ORM for Node.js supporting PostgreSQL, MySQL, MariaDB, SQLite, and SQL Server.

## Purpose

Sequelize provides a familiar, Active Record-style ORM with support for migrations, associations, transactions, and raw queries. It's the most established Node.js ORM with years of production usage.

## Why It Exists

1. **Object-relational mapping**: Maps database tables to JavaScript objects
2. **Cross-database support**: Same API works across PostgreSQL, MySQL, SQLite, and more
3. **Migration system**: Schema changes tracked and versioned
4. **Association management**: Define relationships (hasMany, belongsTo) declaratively

## When to Use Sequelize

- ✅ Existing projects already using Sequelize
- ✅ Multi-database support needed
- ✅ Teams familiar with Active Record pattern
- ✅ Projects needing full ORM features (hooks, scopes, paranoid deletes)
- ✅ JavaScript (non-TypeScript) projects

## When NOT to Use Sequelize

- ❌ New TypeScript projects (use Prisma or Drizzle instead)
- ❌ Projects needing strong type safety
- ❌ Simple query needs (use Knex or raw SQL)
- ❌ Performance-critical queries requiring fine-grained SQL control

## Alternatives

| ORM | Use Instead When |
|-----|-----------------|
| Prisma | Starting a new TypeScript project, need type safety |
| Drizzle | Want SQL-like syntax with TypeScript |
| Knex.js | Need a query builder, not a full ORM |
| TypeORM | Prefer decorator-based approach |

## Bad vs Good Examples

```javascript
// ❌ Bad: N+1 query problem
const users = await User.findAll();
for (const user of users) {
  const posts = await user.getPosts(); // Query per user!
}

// ✅ Good: Eager loading
const users = await User.findAll({
  include: [{ model: Post, where: { published: true } }],
});
```

## Interview Questions

1. **What are Sequelize hooks?** — Lifecycle callbacks (beforeCreate, afterUpdate, etc.) that run before/after model operations, useful for hashing passwords, logging, or validation.

2. **How do you handle migrations in Sequelize?** — Using `sequelize-cli`: `npx sequelize-cli migration:generate`, edit the migration file with `up`/`down` functions, run with `npx sequelize-cli db:migrate`.

## Checklist

- [ ] Models defined with proper data types
- [ ] Associations configured (hasMany, belongsTo, etc.)
- [ ] Migrations used for all schema changes
- [ ] Seeders created for development data
- [ ] Connection pool configured
- [ ] Transactions used for multi-table operations

## References

- [Sequelize Documentation](https://sequelize.org/docs/v6/)
- [Sequelize GitHub](https://github.com/sequelize/sequelize)
