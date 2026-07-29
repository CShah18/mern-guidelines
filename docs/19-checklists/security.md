# Security Audit Checklist

> Routine checks to ensure your application remains hardened against attacks.

Run this audit manually before major releases, or automate parts of it in your CI/CD pipeline.

## 1. Dependency Vulnerabilities
- [ ] Run `npm audit` or `pnpm audit` regularly. Fix any High or Critical vulnerabilities immediately.
- [ ] Use a tool like Dependabot (GitHub) or Snyk to automatically scan dependencies and open PRs for security patches.
- [ ] Review your Docker base image. Ensure you are pulling the latest security patches for your Alpine/Debian image.

## 2. Authentication & Authorization
- [ ] Passwords are hashed using a strong algorithm (Bcrypt or Argon2) with a work factor high enough to deter brute force, but low enough to not stall your server (e.g., Bcrypt factor 10-12).
- [ ] JWTs are signed with a strong, cryptographically secure secret (minimum 256 bits).
- [ ] JWT expiration times are short (e.g., 15 minutes), relying on a secure HttpOnly Refresh Cookie to maintain the session.
- [ ] Role-Based Access Control (RBAC) is enforced on *every* sensitive API route, not just hidden in the frontend UI.

## 3. Data Integrity & Validation
- [ ] EVERY piece of data entering the server (`req.body`, `req.query`, `req.params`) is validated against a strict schema (e.g., Zod).
- [ ] NoSQL Injection: If using MongoDB, ensure query selectors (like `$ne`, `$gt`) cannot be injected via `req.query`. (Using Mongoose schemas mitigates most of this, but raw queries are vulnerable).
- [ ] SQL Injection: If using PostgreSQL, ensure raw strings are never concatenated into queries. (Prisma handles this automatically; only an issue if using `$queryRawUnsafe`).

## 4. Headers & Browser Protection
- [ ] Helmet.js is installed and configured in Express to set secure HTTP headers (X-Frame-Options, X-Content-Type-Options).
- [ ] Content Security Policy (CSP) is configured to prevent the browser from loading unauthorized external scripts (mitigates XSS).
- [ ] Authentication cookies are flagged with `Secure: true`, `HttpOnly: true`, and `SameSite: 'lax'` (or `strict`).

## 5. Denial of Service (DoS)
- [ ] A global rate limiter is active.
- [ ] Payload size limits are enforced on the Express JSON parser to prevent memory exhaustion from massive requests (`app.use(express.json({ limit: '10kb' }))`).
- [ ] Costly operations (like PDF generation or complex DB queries) are rate-limited heavily or offloaded to a background queue.
