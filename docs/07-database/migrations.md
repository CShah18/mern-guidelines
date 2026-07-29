# Database Migrations

> Managing and deploying schema changes safely across environments.

## What are Migrations?

Migrations are version control for your database schema. Instead of manually running SQL commands to add a column, you write a migration file. This ensures every environment (dev, staging, prod) has the exact same database structure.

## Migrations in Prisma (SQL)

Prisma Migrate tracks changes to your `schema.prisma` and generates SQL files.

### 1. Development Workflow

When you modify `schema.prisma` (e.g., add a new `age` field to `User`), run:

```bash
npx prisma migrate dev --name add_user_age
```

What this does:
1. Compares your Prisma schema to your actual development database.
2. Generates a `.sql` file in the `prisma/migrations` folder containing the `ALTER TABLE` statement.
3. Applies the SQL to your development database.
4. Generates a new Prisma Client so your TypeScript code knows about the `age` field.

### 2. Production Workflow

In CI/CD (GitHub Actions) or right before your server starts in production, you DO NOT use `migrate dev`. You use `migrate deploy`.

```bash
# Usually run inside Dockerfile or CI/CD script
npx prisma migrate deploy
```

What this does:
1. Checks the `_prisma_migrations` table in your production DB to see which migrations have already run.
2. Applies any new `.sql` files found in `prisma/migrations` in sequential order.
3. Does *not* reset data or recreate schemas (unlike `dev`).

## Migrations in MongoDB

Because MongoDB is schemaless, it doesn't strictly *require* schema migrations (you can just start saving new fields). However, **data migrations** are still critical. 

If you add a required `status` field to users, you need a script to update all 1,000,000 existing users to have a default `status`.

### Using `migrate-mongo`

```bash
npm install -g migrate-mongo
migrate-mongo init
migrate-mongo create add-user-status
```

This creates a file where you define the `up` (apply) and `down` (rollback) operations.

```javascript
// migrations/20230729_add-user-status.js
module.exports = {
  async up(db, client) {
    // Add default status 'active' to all users missing a status
    await db.collection('users').updateMany(
      { status: { $exists: false } },
      { $set: { status: 'active' } }
    );
  },

  async down(db, client) {
    // Revert the change
    await db.collection('users').updateMany(
      {},
      { $unset: { status: "" } }
    );
  }
};
```

Run it in production:
```bash
migrate-mongo up
```

## Migration Best Practices (Zero-Downtime)

**Rule: Never rename or delete a column in a single deployment.**

If you rename a column, your currently running application (the old version) will crash because the column no longer exists.

### The 3-Step Zero-Downtime Column Rename:

1. **Deployment 1 (Expand)**: Add the new column. Update code to write to *both* old and new columns, but read from the old. Run a background script to backfill the new column with old data.
2. **Deployment 2 (Migrate)**: Update code to read from the new column. Stop writing to the old column.
3. **Deployment 3 (Contract)**: Delete the old column from the database via migration.

## Interview Questions

1. **What is the difference between `prisma migrate dev` and `prisma migrate deploy`?** — `dev` is for local development; it tracks schema changes, generates new SQL migration files, and sometimes resets the database if it gets out of sync. `deploy` is for production; it strictly runs existing SQL files against the DB and never resets data.

2. **How do you handle schema changes in a NoSQL database like MongoDB?** — While the database itself doesn't enforce schema (meaning no `ALTER TABLE` is needed), the application code does (via Mongoose). When adding required fields or restructuring data, a data migration script (using tools like `migrate-mongo`) must be run to update all existing documents to match the new structure, preventing application crashes.

## Checklist

- [ ] All database structural changes tracked in migration files
- [ ] Production deployments use `migrate deploy` (not `dev` or `push`)
- [ ] Data backfills handled before enforcing NOT NULL constraints
- [ ] Destructive migrations (drop column/table) avoided during active deployments

## References
- [Prisma Migrate Concept](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [migrate-mongo](https://github.com/seppevs/migrate-mongo)


## Commands & Suggestions

### Practical Suggestions
- **Never modify past migrations:** Once a migration has been committed and run in production, treat that SQL file as immutable. If you made a mistake, create a *new* migration to fix it.
- **Zero-Downtime:** When renaming a column in production, you cannot simply rename it, or the old code running during deployment will crash. 
  1. Create the new column.
  2. Write to both columns.
  3. Deploy.
  4. Migrate old data to the new column.
  5. Delete the old column.

