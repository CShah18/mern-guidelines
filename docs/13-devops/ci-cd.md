# CI/CD Pipelines

> Continuous Integration and Continuous Deployment

A CI/CD pipeline automates the process of testing, building, and deploying your code. It ensures that broken code never reaches production and that deployments are consistent and repeatable.

## Continuous Integration (CI)

The goal of CI is to verify that new code integrates seamlessly into the main branch. Every time a developer opens a Pull Request (PR) or pushes to `main`, the CI pipeline runs.

**A standard Node/React CI Pipeline:**
1. Checkout the code.
2. Install dependencies (`npm ci` or `pnpm install`).
3. Run Linters (`eslint`) and Formatters (`prettier`).
4. Run Type Checking (`tsc --noEmit`).
5. Run Unit & Integration Tests.
6. (Optional) Run E2E Tests (Playwright).

If any step fails, the pipeline fails, and the Pull Request is blocked from merging.

### Example: GitHub Actions (CI)

```yaml
# .github/workflows/ci.yml
name: Node.js CI

# Run on all pull requests targeting the main branch
on:
  pull_request:
    branches: [ "main" ]

jobs:
  build-and-test:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v3
    
    - name: Use Node.js 20.x
      uses: actions/setup-node@v3
      with:
        node-version: 20.x
        cache: 'npm' # Caches dependencies to speed up future runs
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run Linter
      run: npm run lint
      
    - name: Run Type Check
      run: npx tsc --noEmit
      
    - name: Run Tests
      run: npm test
```

## Continuous Deployment (CD)

The goal of CD is to automatically deploy the code to a server once the CI pipeline passes on the `main` branch.

**A standard CD Pipeline:**
1. Run the CI steps (Lint, Test, Build).
2. Build a Docker Image.
3. Push the Docker Image to a registry (AWS ECR, Docker Hub).
4. SSH into the production server (or connect to a Kubernetes cluster).
5. Pull the new image and restart the containers.

### Example: GitHub Actions (CD to a VPS via SSH)

```yaml
# .github/workflows/cd.yml
name: Deploy to Production

# Only run when code is PUSHED to main (after a PR is merged)
on:
  push:
    branches: [ "main" ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    # Execute commands on the remote server via SSH
    - name: Deploy to Server
      uses: appleboy/ssh-action@master
      with:
        host: ${{ secrets.SERVER_IP }}
        username: ${{ secrets.SERVER_USER }}
        key: ${{ secrets.SSH_PRIVATE_KEY }}
        script: |
          cd /var/www/myapp
          git pull origin main
          npm ci --production
          npm run build
          pm2 restart myapp
```

## Immutable Deployments (Docker) vs Mutable Deployments (SSH)

The CD example above uses SSH to pull code directly onto the server and run `npm install`. This is a **mutable deployment**. It is prone to failure if the server runs out of memory during the build, or if npm goes down.

A better approach is an **immutable deployment**: 
1. The GitHub Action builds a Docker Image.
2. The Action pushes the image to a registry.
3. The Action tells the server, "Download Image v1.2 and run it."

If it fails to run, you simply tell the server, "Run Image v1.1 instead." Rollbacks are instant.

## Interview Questions

1. **What is the difference between `npm install` and `npm ci`?** — `npm install` can update your `package-lock.json` if dependencies have newer minor/patch versions available. `npm ci` (Continuous Integration) strictly follows the lockfile and deletes `node_modules` before installing. It guarantees that the CI environment installs the exact same versions the developer used locally.

2. **Why is it a bad idea to run `npm run build` on your production server?** — Building a React/Next.js app or compiling TypeScript is highly CPU and memory intensive. Running it on a production server could starve your actual running application of resources, causing downtime for users. Builds should happen on CI/CD runners.

## Checklist

- [ ] CI pipeline blocks PRs from merging if tests or linting fail
- [ ] `npm ci` (or `pnpm install --frozen-lockfile`) is used in CI pipelines, not `npm install`
- [ ] Secrets (API Keys, DB passwords) are injected via CI/CD secrets manager, never hardcoded
- [ ] Builds happen on CI runners, not on production servers

## References
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
