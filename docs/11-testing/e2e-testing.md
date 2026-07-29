# End-to-End (E2E) Testing with Playwright

> Testing your application exactly as a user would experience it.

E2E tests spin up a real browser (Chromium, Firefox, WebKit), navigate to your frontend, click buttons, fill out forms, and assert that the correct things happen on the screen and in the database.

**Playwright** (by Microsoft) is currently the industry standard for modern E2E testing, largely replacing Cypress due to its superior speed, multi-tab support, and native WebKit engine.

## The Strategy

E2E tests are **slow** and **brittle** (they break if you change a button's CSS class). Therefore, you should not write an E2E test for every single edge case (use Unit tests for that). 

**Write E2E tests for the "Happy Paths" and Critical User Journeys (CUJ):**
1. User can sign up, log in, and log out.
2. User can add an item to the cart and checkout.
3. Admin can create a new post and it appears on the public feed.

## Example: Playwright Test

```typescript
// tests/e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test('User can log in and see dashboard', async ({ page }) => {
  // 1. Navigate to the login page
  await page.goto('http://localhost:3000/login');

  // 2. Interact with the DOM exactly as a user would
  await page.getByLabel('Email Address').fill('test@example.com');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign In' }).click();

  // 3. Assert the outcome (Wait for the URL to change to the dashboard)
  await expect(page).toHaveURL(/.*dashboard/);

  // 4. Assert UI changes
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
});
```

## Data Management (The Hard Part)

How do you guarantee that `test@example.com` exists in the database before the test runs, and how do you clean it up after?

### Approach 1: Seeding
Before running the Playwright suite, run a script that wipes a specific E2E test database and seeds it with known data.

### Approach 2: Setup/Teardown API Routes
Create special API routes in your backend (only active in `NODE_ENV=test`) that Playwright can call to create or destroy data on the fly.

```typescript
// Playwright test setup
test.beforeAll(async ({ request }) => {
  // Call the secret test API to create a user
  await request.post('http://localhost:3000/api/test/create-user', {
    data: { email: 'test@example.com', password: 'password123' }
  });
});
```

## Avoiding Flakiness

A "flaky" test passes sometimes and fails other times without code changes. This usually happens because the test didn't wait long enough for a network request to finish or an animation to complete.

**Playwright handles this automatically.** Its `expect` matchers auto-retry until the condition is met or a timeout is reached. 
- ❌ `expect(await page.isVisible('.btn')).toBe(true)` (Evaluates instantly, might fail if API is slow)
- ✅ `await expect(page.locator('.btn')).toBeVisible()` (Waits and retries until visible)

## Interview Questions

1. **Why choose Playwright over Cypress?** — Playwright allows you to test multiple tabs/windows simultaneously, supports native WebKit (Safari), runs tests in parallel much faster out-of-the-box, and has excellent auto-waiting mechanisms.

2. **What is the Testing Pyramid, and where do E2E tests fit?** — The pyramid suggests having many fast Unit tests at the bottom, some Integration tests in the middle, and a few E2E tests at the top. E2E tests are at the top because they provide the highest confidence but are the slowest to run and hardest to maintain.

## Checklist

- [ ] Playwright configured for critical user journeys (Happy Paths)
- [ ] Tests use locators based on accessibility (`getByRole`, `getByLabel`) rather than CSS selectors
- [ ] Database state is managed reliably (seeding or setup/teardown scripts)
- [ ] `await expect()...` used to leverage Playwright's auto-retrying assertions

## References
- [Playwright Documentation](https://playwright.dev/)


## Commands & Suggestions

### Installation
```bash
npm init playwright@latest
```

### Practical Suggestions
- **Target Critical User Journeys (CUJs):** E2E tests are slow and brittle. Do not write E2E tests for every button state. Write them for the critical paths: "Can a user log in, add an item to the cart, and checkout successfully?"
- **Test IDs:** Don't select elements using fragile CSS classes (like `.bg-blue-500`). Add `data-testid="submit-btn"` to your React components, and use `page.getByTestId('submit-btn')` in Playwright.

