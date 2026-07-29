# Pull Request Review Checklist

> What to look for before hitting "Approve".

A Pull Request review is not just about finding bugs; it is about maintaining a high standard of code quality, readability, and architecture.

## 1. Architecture & Design
- [ ] Does this code belong in this component/service, or should it be extracted?
- [ ] Is the business logic separated from the UI? (React components shouldn't have 300 lines of data transformation logic).
- [ ] Are we re-inventing the wheel? (e.g., writing a custom date formatter when `date-fns` is already in `package.json`).
- [ ] Does this change break the Single Responsibility Principle (SRP)?

## 2. Security & Performance
- [ ] Are any API keys or secrets accidentally hardcoded in this PR?
- [ ] Are new database queries indexed? Is there an N+1 query problem introduced here?
- [ ] Is user input sanitized and validated (via Zod/Joi) before hitting the database?
- [ ] In React: Are there any obvious re-render traps? (e.g., passing a new inline object/array to a memoized component on every render).

## 3. Readability & Maintainability
- [ ] Are variable and function names descriptive? (No `data1`, `tempArr`, `handleThing`).
- [ ] Are complex blocks of code accompanied by a `WHY` comment (TSDoc)?
- [ ] Is the code DRY? (If this logic exists elsewhere, should it be abstracted?)
- [ ] Is there dead code or unused imports left over from debugging?

## 4. Testing
- [ ] Are there unit tests for the new business logic?
- [ ] Do the existing tests still pass, or did this PR break unrelated functionality?
- [ ] If this is a UI change, has it been tested on mobile viewport sizes?

## How to give good feedback
- **Be kind:** Critique the code, not the coder. 
- **Be objective:** "This function is too long, let's break it up" is better than "This code is messy."
- **Provide solutions:** If you point out a problem, suggest a specific fix or link to documentation.
