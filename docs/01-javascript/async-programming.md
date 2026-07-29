# Async Programming

> Understanding asynchronous JavaScript: callbacks, Promises, async/await, and the event loop.

## Purpose

JavaScript is single-threaded, so async programming is how it handles operations that take time (API calls, database queries, file I/O) without blocking the main thread.

---

## The Evolution of Async JavaScript

```mermaid
flowchart LR
    A[Callbacks<br/>2009] --> B[Promises<br/>ES2015]
    B --> C[async/await<br/>ES2017]
    C --> D[Top-level await<br/>ES2022]
```

---

## Callbacks (The Old Way)

```javascript
// ❌ Callback Hell (Pyramid of Doom)
getUser(userId, (err, user) => {
  if (err) return handleError(err);
  getPosts(user.id, (err, posts) => {
    if (err) return handleError(err);
    getComments(posts[0].id, (err, comments) => {
      if (err) return handleError(err);
      console.log(comments); // Finally!
    });
  });
});
```

**Problem**: Nested callbacks create unreadable, unmaintainable code.

---

## Promises

```javascript
// ✅ Promise chain — flat and readable
getUser(userId)
  .then(user => getPosts(user.id))
  .then(posts => getComments(posts[0].id))
  .then(comments => console.log(comments))
  .catch(error => handleError(error))
  .finally(() => cleanup());
```

### Creating Promises

```javascript
function fetchData(url) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url);
    xhr.onload = () => resolve(xhr.responseText);
    xhr.onerror = () => reject(new Error('Network error'));
    xhr.send();
  });
}
```

### Promise Combinators

```javascript
// Promise.all — Wait for ALL to resolve (fails fast on any rejection)
const [users, posts, comments] = await Promise.all([
  fetchUsers(),
  fetchPosts(),
  fetchComments(),
]);

// Promise.allSettled — Wait for ALL to complete (never rejects)
const results = await Promise.allSettled([
  fetchUsers(),    // { status: 'fulfilled', value: [...] }
  fetchPosts(),    // { status: 'rejected', reason: Error }
  fetchComments(), // { status: 'fulfilled', value: [...] }
]);

// Promise.race — First to resolve OR reject wins
const result = await Promise.race([
  fetchFromServer1(),
  fetchFromServer2(),
]);

// Promise.any — First to resolve wins (ignores rejections)
const fastest = await Promise.any([
  fetchFromCache(),    // Might reject (cache miss)
  fetchFromDatabase(), // Slower but reliable
]);
```

---

## async/await (The Modern Way)

```javascript
// ✅ Clean, readable, looks synchronous
async function getUserWithPosts(userId) {
  try {
    const user = await getUser(userId);
    const posts = await getPosts(user.id);
    const comments = await getComments(posts[0].id);
    return { user, posts, comments };
  } catch (error) {
    console.error('Failed:', error.message);
    throw error;
  }
}
```

### Common Patterns

```javascript
// Sequential execution (when order matters)
const user = await fetchUser();
const posts = await fetchPosts(user.id); // Depends on user

// Parallel execution (when independent)
const [users, products] = await Promise.all([
  fetchUsers(),
  fetchProducts(),
]);

// Error handling per operation
async function processOrder(orderId) {
  const order = await fetchOrder(orderId);

  const payment = await processPayment(order).catch(err => {
    console.error('Payment failed:', err);
    return null; // Continue with null payment
  });

  if (!payment) {
    await cancelOrder(orderId);
    return;
  }

  await sendConfirmation(order);
}
```

### Common Mistakes

```javascript
// ❌ Bad: Unnecessary sequential execution
async function getData() {
  const users = await fetchUsers();      // Waits 500ms
  const products = await fetchProducts(); // Waits 500ms
  // Total: 1000ms
}

// ✅ Good: Parallel when independent
async function getData() {
  const [users, products] = await Promise.all([
    fetchUsers(),    // Starts immediately
    fetchProducts(), // Starts immediately
  ]);
  // Total: 500ms (max of both)
}

// ❌ Bad: forEach with async (doesn't wait!)
items.forEach(async (item) => {
  await processItem(item); // These run in parallel, not sequentially!
});

// ✅ Good: for...of for sequential async
for (const item of items) {
  await processItem(item); // Waits for each
}

// ✅ Good: Promise.all for parallel async
await Promise.all(items.map(item => processItem(item)));
```

---

## The Event Loop

```mermaid
flowchart TB
    A[Call Stack] --> B{Stack empty?}
    B -->|No| A
    B -->|Yes| C[Check Microtask Queue<br/>Promises, queueMicrotask]
    C --> D{Queue empty?}
    D -->|No| E[Execute microtask] --> A
    D -->|Yes| F[Check Macrotask Queue<br/>setTimeout, setInterval, I/O]
    F --> G{Queue empty?}
    G -->|No| H[Execute one macrotask] --> A
    G -->|Yes| B
```

### Execution Order

```javascript
console.log('1 - synchronous');

setTimeout(() => console.log('2 - macrotask'), 0);

Promise.resolve().then(() => console.log('3 - microtask'));

queueMicrotask(() => console.log('4 - microtask'));

console.log('5 - synchronous');

// Output: 1, 5, 3, 4, 2
// Synchronous first, then microtasks, then macrotasks
```

---

## Real-World Patterns

### Retry Logic

```javascript
async function fetchWithRetry(url, retries = 3, delay = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      if (i === retries - 1) throw error;
      console.warn(`Retry ${i + 1}/${retries} after ${delay}ms`);
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 2; // Exponential backoff
    }
  }
}
```

### Timeout

```javascript
async function fetchWithTimeout(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}
```

### Debounce

```javascript
function debounce(fn, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

// Usage: Search input
const handleSearch = debounce(async (query) => {
  const results = await searchAPI(query);
  displayResults(results);
}, 300);
```

---

## Interview Questions

1. **What is the event loop?** — The mechanism that handles async operations in single-threaded JavaScript. It checks the call stack, executes microtasks (promises), then macrotasks (setTimeout, I/O) in a continuous loop.

2. **What is the difference between microtasks and macrotasks?** — Microtasks (Promise.then, queueMicrotask) execute after the current task and before the next macrotask. Macrotasks (setTimeout, setInterval, I/O) execute one per loop iteration.

3. **What does `Promise.all` vs `Promise.allSettled` do?** — `Promise.all` rejects immediately if any promise rejects. `Promise.allSettled` waits for all promises to complete and returns their results, regardless of fulfillment or rejection.

4. **Why can't you use `forEach` with `async/await`?** — `forEach` doesn't await the callback's return value. All async callbacks start executing simultaneously. Use `for...of` for sequential or `Promise.all(arr.map(...))` for parallel.

5. **Explain `async/await` under the hood.** — `async` functions return a Promise. `await` pauses execution within the function, scheduling the rest as a microtask when the awaited Promise resolves. The event loop continues processing other tasks during the pause.

## Checklist

- [ ] Using `async/await` over raw Promises and callbacks
- [ ] Using `Promise.all()` for independent async operations
- [ ] Using `for...of` for sequential async iteration
- [ ] Proper error handling with `try/catch` in async functions
- [ ] Understanding microtask vs macrotask priority
- [ ] Implementing retry logic for network requests
- [ ] Using `AbortController` for request cancellation

## References

- [MDN — Async JavaScript](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous)
- [JavaScript.info — Promises](https://javascript.info/promise-basics)
- [Event Loop Visualization](https://www.jsv9000.app/)
