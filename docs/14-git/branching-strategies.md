# Branching Strategies

> Organizing code collaboration across teams.

Choosing the right branching strategy depends on the size of your team and how frequently you deploy to production.

## 1. GitHub Flow (Recommended for most Web Apps)

A lightweight, feature-branch-based workflow. Ideal for CI/CD environments where you deploy to production multiple times a day.

### The Rules:
1. `main` is the only long-living branch. **`main` must always be deployable.**
2. To work on a feature, create a descriptively named branch off `main` (e.g., `feature/login-page`).
3. Commit to that branch locally and regularly push to the server.
4. When you need feedback or are ready to merge, open a Pull Request (PR) against `main`.
5. Once the PR is approved and CI tests pass, it is merged into `main`.
6. `main` is immediately deployed to production.

```mermaid
gitGraph
    commit
    commit
    branch feature/login
    checkout feature/login
    commit
    commit
    checkout main
    merge feature/login
    commit tag: "Deploy to Prod"
```

## 2. Git Flow (For Versioned Software)

A strict branching model designed for software with specific versioned releases (e.g., a downloadable desktop app, or an on-premise enterprise server). It is generally **too complex for modern web applications.**

### The Rules:
1. Two long-living branches: `main` (stores official release history) and `develop` (serves as the integration branch for features).
2. Feature branches branch off `develop` and merge back into `develop`.
3. When `develop` has enough features for a release, a `release/1.2.0` branch is created off `develop`.
4. Only bug fixes happen on the `release` branch.
5. When ready, the `release` branch is merged into BOTH `main` (and tagged `v1.2.0`) and `develop`.
6. If a critical bug is found in production, a `hotfix` branch is created directly off `main`, fixed, and merged back into both `main` and `develop`.

## 3. Trunk-Based Development (For Elite CI/CD Teams)

Developers commit directly to the `main` branch (the "trunk"), sometimes multiple times a day.

### The Rules:
1. No long-living feature branches. Branches last a few hours at most, or developers push directly to `main`.
2. **Feature Flags** are heavily used. If a feature is half-finished, it is pushed to `main` but hidden behind a toggle (`if (FEATURE_FLAGS.NEW_LOGIN) { ... }`).
3. Requires extremely robust automated testing. If a bad commit hits `main`, the CI pipeline must catch it instantly.

**Pros**: Eliminates "merge hell" (where a feature branch lives for 2 weeks and has 100 merge conflicts when trying to integrate).

## Interview Questions

1. **Why is Git Flow often discouraged for modern SaaS applications?** — Modern SaaS applications (like a Next.js web app) are typically deployed continuously, sometimes dozens of times a day. Git Flow was designed for software that has distinct, infrequent release cycles (like v1.0, v1.1). The overhead of maintaining `develop` and `release` branches slows down continuous deployment.

2. **What is a Feature Flag (or Feature Toggle)?** — A configuration technique that allows you to turn a feature on or off in production without deploying new code. It is essential for Trunk-Based Development, allowing developers to safely merge incomplete features into the `main` branch without exposing them to users.

## Checklist

- [ ] `main` branch is protected (requires PR reviews and passing CI checks to merge)
- [ ] Feature branches use a standard naming convention (`feature/`, `bugfix/`, `hotfix/`)
- [ ] Stale branches are deleted after merging to keep the repository clean

## References
- [GitHub Flow](https://docs.github.com/en/get-started/quickstart/github-flow)
- [Trunk Based Development](https://trunkbaseddevelopment.com/)
