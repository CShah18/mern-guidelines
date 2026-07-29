# Naming Conventions

> Naming is one of the hardest problems in computer science. Standardizing it reduces cognitive load.

## 1. Case Conventions in MERN

| Context | Case Style | Example |
|---------|------------|---------|
| Variables & Functions | `camelCase` | `const userCount = 0;`, `function getUser()` |
| Classes & React Components | `PascalCase` | `class UserService`, `function Button()` |
| Constants & Enums | `UPPER_SNAKE_CASE` | `const MAX_RETRIES = 5;`, `enum Role { ADMIN }` |
| Files & Folders | `kebab-case` | `user-profile.tsx`, `utils/date-helpers.ts` |
| Database Columns | `snake_case` (often) | `created_at`, `user_id` (Mapped to camelCase in ORM) |

## 2. Reveal Intent

A variable name should tell you why it exists, what it does, and how it is used.

**Bad:**
```javascript
const d = 5; // Elapsed time in days
const data = await fetch('/api/stuff');
const arr = ['apple', 'banana'];
```

**Good:**
```javascript
const elapsedTimeInDays = 5;
const userProfileData = await fetch('/api/user/profile');
const validFruitOptions = ['apple', 'banana'];
```

## 3. Booleans should ask a question

Boolean variables and functions returning booleans should sound like a true/false question. Use prefixes like `is`, `has`, `can`, or `should`.

**Bad:**
```javascript
const valid = true;
const error = false; // Is this the error object, or a boolean indicating an error exists?
const write = true;
```

**Good:**
```javascript
const isValid = true;
const hasError = false;
const canWrite = true;
```

## 4. Functions should do what they say

Functions are verbs. They should start with an action word (get, set, create, delete, handle, fetch).

**Bad:**
```javascript
function email() { ... } // Is it getting an email? Sending an email? Formatting one?
function user() { ... }
```

**Good:**
```javascript
function sendWelcomeEmail() { ... }
function fetchUserProfile() { ... }
function formatCurrency() { ... }
```

## 5. Event Handlers in React

Standardize how you name event handlers to distinguish between the *prop* and the *function implementation*.

- **Props** should start with `on` (e.g., `onClick`, `onSubmit`).
- **Handler functions** should start with `handle` (e.g., `handleClick`, `handleSubmit`).

```tsx
function LoginForm() {
  // The implementation
  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    // The prop
    <form onSubmit={handleSubmit}>
      <button onClick={handleCancel}>Cancel</button>
    </form>
  )
}
```

## Interview Questions

1. **Why do we use PascalCase for React components?** — Because React relies on capitalization to distinguish between native DOM elements (like `<div>` or `<button>`) and custom React components (like `<MyButton>`). If you name your component `myButton`, React will try to render a non-existent HTML tag called `<mybutton>`.

2. **Why is it important to use `kebab-case` for filenames?** — Operating systems treat case sensitivity differently. Windows and macOS (by default) are case-insensitive (meaning `User.ts` and `user.ts` are the same file). Linux (where your CI/CD and production servers live) is case-sensitive. Mixing cases in filenames often leads to the infamous "It works on my machine but breaks in CI" bug. `kebab-case` is 100% lowercase, eliminating this risk entirely.

## Checklist

- [ ] React components are `PascalCase`
- [ ] Variables and functions are `camelCase`
- [ ] Booleans use `is`, `has`, `can`, or `should` prefixes
- [ ] Filenames use strictly lowercase `kebab-case` to avoid cross-OS issues

## References
- [Clean Code by Robert C. Martin](https://www.amazon.com/Clean-Code-Handbook-Software-Craftsmanship/dp/0132350882)
