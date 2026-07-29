# Pre-Launch Checklist

> Final verifications before pushing a major feature or new application to production.

Going live without checking these items usually results in a panicked hotfix at 2:00 AM.

## 1. Environment & Infrastructure
- [ ] `NODE_ENV` is explicitly set to `production` (Disables heavy React dev tools and optimizes Express routing).
- [ ] Database credentials point to the Production DB, not Staging or Localhost.
- [ ] PM2 is configured in `cluster` mode to utilize all CPU cores, or Docker/K8s replicas are set appropriately.
- [ ] CI/CD pipeline is active and the `main` branch is protected.

## 2. Security
- [ ] CORS is configured strictly. (`Origin: *` is disabled).
- [ ] Rate limiting is active on the API, especially on `/login` and `/register` routes.
- [ ] HTTPS/TLS is enforced (usually handled by the load balancer, e.g., Cloudflare or AWS ALB).
- [ ] Secrets (Stripe Keys, JWT Secrets) are injected securely via Environment Variables, NOT hardcoded in source control.

## 3. Database
- [ ] All required indexes are created in the production database.
- [ ] Migrations (`prisma migrate deploy`) run automatically during the CI/CD pipeline, before the new Node servers spin up.
- [ ] Database automated backups are enabled and the retention policy is verified.

## 4. Frontend Performance
- [ ] The build succeeds without warnings (`npm run build`).
- [ ] Large images are optimized (using Next.js `<Image>`).
- [ ] All hardcoded `localhost:3000` URLs have been replaced with dynamic environment variables (`NEXT_PUBLIC_API_URL`).
- [ ] SEO Meta tags (Title, Description, OpenGraph images) are populated.

## 5. Observability
- [ ] Application Performance Monitoring (APM) like Sentry or Datadog is initialized.
- [ ] Error boundary catchers in React are wired up to log to Sentry.
- [ ] Production logs are being written in JSON format (via Pino or Winston) to a log aggregator.
