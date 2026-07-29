# Conventional Commits

> Standardizing commit messages for better history and automated releases.

A well-crafted Git commit message is the best way to communicate context about a change to your fellow developers (and to your future self). 

The **Conventional Commits** specification provides a lightweight convention on top of commit messages, making them readable by humans and parsable by machines.

## The Structure

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### 1. Type

The type communicates the *intent* of the change.

- **`feat`**: A new feature for the user (correlates with a `MINOR` release in Semantic Versioning).
- **`fix`**: A bug fix for the user (correlates with a `PATCH` release).
- **`docs`**: Changes to documentation only (README, comments).
- **`style`**: Formatting, missing semi-colons, etc. (no code logic changes).
- **`refactor`**: Refactoring production code (neither fixes a bug nor adds a feature).
- **`perf`**: A code change that improves performance.
- **`test`**: Adding missing tests or correcting existing tests.
- **`chore`**: Updating build tasks, package manager configs, etc. (no production code changes).

### 2. Scope (Optional)

A noun describing the section of the codebase the commit affects, enclosed in parentheses.

Examples: `feat(auth): ...`, `fix(button): ...`, `refactor(database): ...`

### 3. Description

A short, imperative summary of the code change.
- Use the imperative, present tense: "change" not "changed" nor "changes".
- Don't capitalize the first letter.
- No dot (`.`) at the end.

### 4. Body (Optional)

Used to provide additional contextual information. What is the motivation for the change? How does it differ from the previous behavior?

### 5. Breaking Changes

If the commit introduces a breaking change (correlates with a `MAJOR` release in Semantic Versioning), you indicate it with an exclamation mark `!` before the colon, OR by adding `BREAKING CHANGE:` in the footer.

## Examples

**Adding a new feature:**
```
feat(auth): add google oauth login support
```

**Fixing a bug:**
```
fix(cart): prevent negative quantities in checkout
```

**A Breaking Change:**
```
feat(api)!: upgrade to v2 routing schema

BREAKING CHANGE: All API routes now require the /v2 prefix.
```

## Why do this?

When your commit history is machine-readable, you can use tools like **Semantic Release** to automate your versioning. 
- If a script sees `feat:` in the commits since the last release, it bumps the version from `1.1.0` to `1.2.0`. 
- If it sees `fix:`, it bumps `1.1.0` to `1.1.1`.
- If it sees `!`, it bumps `1.1.0` to `2.0.0`.
- It can then automatically generate a `CHANGELOG.md` file summarizing all the new features and fixes!

## Enforcing Conventions

Use tools like **Commitlint** and **Husky** to enforce this standard. If a developer tries to commit a message like `Fixed the thing`, Husky intercepts the commit, runs Commitlint, and rejects the commit with an error until they rewrite it to `fix: correct the thing`.

## Interview Questions

1. **What is the difference between `feat` and `chore` in conventional commits?** — `feat` indicates a change to the actual production code that adds new functionality for the end user. `chore` indicates maintenance tasks that do not affect the production application (e.g., updating a devDependency, changing a CI/CD script, or updating `.gitignore`).

2. **How does Conventional Commits relate to Semantic Versioning (SemVer)?** — SemVer dictates version numbers in the format `MAJOR.MINOR.PATCH`. Conventional commits map directly to these: `fix:` triggers a PATCH, `feat:` triggers a MINOR, and `!` (or `BREAKING CHANGE`) triggers a MAJOR release.

## Checklist

- [ ] Every commit message follows the `<type>: <description>` format
- [ ] Description is written in the imperative mood ("add", not "added")
- [ ] Husky and Commitlint are installed to enforce conventions automatically

## References
- [Conventional Commits Specification](https://www.conventionalcommits.org/en/v1.0.0/)
