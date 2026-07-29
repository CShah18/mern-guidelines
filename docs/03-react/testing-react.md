# Testing React

> Best practices for testing React components using Jest and React Testing Library.

## Philosophy

> "The more your tests resemble the way your software is used, the more confidence they can give you." — Kent C. Dodds

Don't test implementation details (like component state or internal methods). Test what the user sees and interacts with.

## Setup (Vitest + RTL)

Vite projects usually use Vitest instead of Jest for much faster execution, but the API is nearly identical.

```tsx
// button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('renders the label correctly', () => {
    render(<Button label="Submit" />);
    // Use getByRole for accessibility-first testing
    expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument();
  });

  it('calls onClick when clicked', async () => {
    const handleClick = vi.fn(); // vi.fn() in vitest, jest.fn() in jest
    render(<Button label="Submit" onClick={handleClick} />);
    
    // userEvent is closer to real browser behavior than fireEvent
    const user = userEvent.setup();
    await user.click(screen.getByRole('button'));
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

## Selecting Elements (Priority Order)

Always try to select elements the way a user (or assistive technology) would.

1. **`getByRole`** (Highest priority): `getByRole('button', { name: /submit/i })`
2. **`getByLabelText`**: For form inputs.
3. **`getByPlaceholderText`**: For inputs without labels.
4. **`getByText`**: For non-interactive elements (headings, paragraphs).
5. **`getByDisplayValue`**: For input current values.
6. **`getByAltText`**: For images.
7. **`getByTitle`**: For `title` attributes.
8. **`getByTestId`** (Lowest priority): Use only when role/text isn't viable.

## Async Testing

Testing components that fetch data or have asynchronous state updates.

```tsx
// UserProfile fetches user data on mount
it('loads and displays user data', async () => {
  render(<UserProfile userId="1" />);
  
  // 1. Initial state
  expect(screen.getByText(/loading/i)).toBeInTheDocument();
  
  // 2. Wait for async update
  // findBy* is async (returns a Promise), getBy* is synchronous
  const userName = await screen.findByRole('heading', { name: 'John Doe' });
  expect(userName).toBeInTheDocument();
  
  // 3. Ensure loading state is gone
  expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
});
```

## Mocking API Calls

Don't use real APIs in tests. Mock them using MSW (Mock Service Worker).

```tsx
import { rest } from 'msw';
import { setupServer } from 'msw/node';

// 1. Setup mock server
const server = setupServer(
  rest.get('/api/users/1', (req, res, ctx) => {
    return res(ctx.json({ id: '1', name: 'John Doe' }));
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// 2. Test runs normally, MSW intercepts the fetch call
it('displays user data from API', async () => {
  render(<UserProfile userId="1" />);
  expect(await screen.findByText('John Doe')).toBeInTheDocument();
});
```

## Interview Questions

1. **Why is React Testing Library preferred over Enzyme?** — Enzyme encouraged testing implementation details (like `.state()` or `.instance()`). When the implementation changed (e.g., rewriting a class component to hooks), tests broke. RTL forces you to test DOM output and user interactions, making tests resilient to refactoring.

2. **What is the difference between getBy, queryBy, and findBy?**
   - `getBy`: Returns the element. Throws an error if not found.
   - `queryBy`: Returns the element, or `null` if not found. Use to assert an element is *not* present.
   - `findBy`: Returns a Promise that resolves when the element is found (waits up to 1000ms by default). Use for async changes.

## Checklist

- [ ] Tests verify behavior (inputs/outputs), not internal state
- [ ] Elements queried by role or label, not CSS classes
- [ ] `userEvent` used instead of `fireEvent` where possible
- [ ] API calls mocked (preferably via MSW)
- [ ] Async changes asserted with `findBy*` or `waitFor`

## References
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Common mistakes with RTL](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)


## Commands & Suggestions

### Installation
For modern React testing, we use Vitest and React Testing Library:
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

### Practical Suggestions
- **Test User Behavior, Not Implementation:** Avoid querying by `className` or checking state directly. Use `screen.getByRole('button', { name: /submit/i })` and simulate real clicks with `userEvent.click()`.
- **Mocking APIs:** Use **MSW (Mock Service Worker)** (`npm install -D msw`) to intercept network requests during tests. This allows you to test your components as if they were talking to a real API, without actually hitting your backend.

