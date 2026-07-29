# Testing Strategies

> Establishing confidence in your codebase through automated testing at every layer.

## Documents

| Document | Description |
|----------|-------------|
| [Unit Testing](./unit-testing.md) | Testing isolated functions and components |
| [Integration Testing](./integration-testing.md) | Testing how parts of the system work together (e.g., API + Database) |
| [E2E Testing (Playwright)](./e2e-testing.md) | Testing the entire user journey from the browser |

## The Testing Pyramid

1. **Unit Tests (Many)**: Fast, cheap, isolated. They run in milliseconds. They test functions, utilities, and isolated React components. (Tools: Vitest, Jest).
2. **Integration Tests (Some)**: Slower, more expensive. They test how components interact with external systems like databases or how multiple components work together. (Tools: Vitest, Supertest).
3. **E2E Tests (Few)**: Slowest, most expensive, most brittle. They spin up a real browser and click through your app. They provide the highest confidence that the app actually works. (Tools: Playwright, Cypress).
