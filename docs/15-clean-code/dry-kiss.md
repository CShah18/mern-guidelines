# DRY & KISS

> Guiding principles for writing maintainable and simple code.

## 1. DRY: Don't Repeat Yourself

> "Every piece of knowledge must have a single, unambiguous, authoritative representation within a system."

When you copy and paste code, you create a maintenance nightmare. If a bug is found in the original code, you have to remember to fix it in all 5 places you pasted it.

### The Problem

```typescript
// Copied and pasted validation logic
function createUser(req, res) {
  if (!req.body.email || !req.body.email.includes('@')) {
    return res.status(400).send('Invalid email');
  }
  // ...
}

function updateUser(req, res) {
  if (req.body.email && !req.body.email.includes('@')) {
    return res.status(400).send('Invalid email');
  }
  // ...
}
```

### The Solution (Abstraction)

Extract the shared logic into a single, authoritative function or use a validation schema (like Zod).

```typescript
// Single source of truth
const isValidEmail = (email: string) => email && email.includes('@');

function createUser(req, res) {
  if (!isValidEmail(req.body.email)) return res.status(400).send('Invalid email');
}
```

### The Danger of DRY (AHA Programming)

Don't apply DRY too early. **AHA** stands for "Avoid Hasty Abstractions."

If two pieces of code look identical today, but serve entirely different business purposes, forcing them into one generic function creates a tangled mess. When one business requirement changes, you have to add an `if` statement to your shared function. Eventually, your shared function takes 10 boolean flags and is impossible to read.

**Rule of thumb:** Prefer duplication over the wrong abstraction. Wait until you see the code repeated 3 times before abstracting it (The Rule of Three).

---

## 2. KISS: Keep It Simple, Stupid

> "Most systems work best if they are kept simple rather than made complicated."

Don't write clever code. Don't write code to handle features you "might" need in the future (YAGNI - You Aren't Gonna Need It).

### The Problem (Over-engineering)

```typescript
// ❌ Clever, but unreadable
const getStatus = (c) => c === 1 ? 'A' : c === 2 ? 'P' : c === 3 ? 'D' : 'U';
```

### The Solution (Simple)

Write code that a junior developer can understand in 5 seconds.

```typescript
// ✅ Simple and readable
const getStatus = (code) => {
  switch (code) {
    case 1: return 'Active';
    case 2: return 'Pending';
    case 3: return 'Deleted';
    default: return 'Unknown';
  }
};
```

## Interview Questions

1. **When is it appropriate to violate the DRY principle?** — When the code duplication is coincidental rather than conceptual. If two different services happen to have 5 lines of identical code today, but they represent different business rules that are likely to evolve independently, abstracting them into a single function creates coupling. It is better to duplicate the code (AHA - Avoid Hasty Abstractions) than to create a rigid, parameter-heavy abstraction.

2. **What does YAGNI stand for and how does it relate to KISS?** — YAGNI stands for "You Aren't Gonna Need It". It is a principle from Extreme Programming that states you should not build functionality until it is deemed necessary. It supports KISS by preventing developers from over-engineering solutions to problems that do not yet exist, thereby keeping the codebase simple.

## Checklist

- [ ] Code is not copy-pasted across multiple files (DRY)
- [ ] Code is not prematurely abstracted if the business logic is different (AHA)
- [ ] Solutions are straightforward and avoid "clever" one-liners that sacrifice readability (KISS)
- [ ] Code solves today's problem, not hypothetical future problems (YAGNI)

## References
- [The DRY Principle](https://en.wikipedia.org/wiki/Don%27t_repeat_yourself)
- [AHA Programming](https://kentcdodds.com/blog/aha-programming)
