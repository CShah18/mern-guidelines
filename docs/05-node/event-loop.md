# The Node.js Event Loop

> Understanding how Node.js achieves asynchronous, non-blocking I/O using a single thread.

## The Misconception

"Node.js is completely single-threaded."

**Truth:** Your *JavaScript code* runs on a single thread (the V8 engine thread). However, Node.js uses a C++ library called **libuv** to offload I/O operations (file system, network, crypto) to the OS kernel or a hidden thread pool. Node.js is fundamentally multi-threaded under the hood.

## Architecture

```mermaid
graph TD
    A[JavaScript Application] --> B[V8 Engine]
    B --> C[Node.js Bindings]
    C --> D[libuv]
    
    D --> E{Operation Type}
    E -->|Network I/O| F[OS Kernel (epoll/kqueue/IOCP)]
    E -->|File I/O, DNS, Crypto| G[libuv Thread Pool (default 4 threads)]
    
    F -.-> H[Event Queue]
    G -.-> H
    H -.->|Event Loop| B
```

## The Event Loop Phases

The Event Loop is a continuous loop that executes callbacks when async operations complete. It has specific phases, executed in this strict order:

1. **Timers Phase**: Executes callbacks scheduled by `setTimeout()` and `setInterval()`.
2. **Pending Callbacks**: Executes I/O callbacks deferred to the next loop iteration.
3. **Idle, Prepare**: Internal Node.js use only.
4. **Poll Phase**: Retrieves new I/O events; executes I/O related callbacks (almost all except close callbacks, timers, and `setImmediate`). Node will block and wait here if the other queues are empty.
5. **Check Phase**: Executes `setImmediate()` callbacks.
6. **Close Callbacks**: Executes close events (e.g., `socket.on('close', ...)`).

*Note: Between every phase, Node.js checks the **Microtask Queue** (`process.nextTick` and Promises) and drains it completely before moving to the next phase.*

## Execution Order Example

```javascript
const fs = require('fs');

console.log('1. Start');

setTimeout(() => console.log('2. setTimeout'), 0);
setImmediate(() => console.log('3. setImmediate'));

Promise.resolve().then(() => console.log('4. Promise'));
process.nextTick(() => console.log('5. nextTick'));

fs.readFile(__filename, () => {
  console.log('6. readFile (I/O)');
  setTimeout(() => console.log('7. setTimeout inside I/O'), 0);
  setImmediate(() => console.log('8. setImmediate inside I/O'));
  process.nextTick(() => console.log('9. nextTick inside I/O'));
});

console.log('10. End');

/* Expected Output:
   1. Start
   10. End
   5. nextTick       (Microtasks run after sync code)
   4. Promise        (Promises run after nextTick)
   2. setTimeout     (Timers phase)
   3. setImmediate   (Check phase)
   6. readFile       (Poll phase)
   9. nextTick inside I/O
   8. setImmediate inside I/O (Check phase comes right after Poll)
   7. setTimeout inside I/O   (Timers phase comes in next loop iteration)
*/
```

## Blocking the Event Loop (The #1 Node.js Sin)

Because JavaScript is single-threaded, a CPU-intensive task will block all other clients from getting a response.

```javascript
app.get('/hash', (req, res) => {
  // ❌ BAD: Synchronous hashing blocks the event loop for EVERY user
  const hash = bcrypt.hashSync(req.query.password, 12); 
  res.send(hash);
});

app.get('/hash-good', async (req, res) => {
  // ✅ GOOD: Asynchronous hashing uses the libuv thread pool. 
  // The event loop is free to serve other users while this calculates.
  const hash = await bcrypt.hash(req.query.password, 12);
  res.send(hash);
});
```

**Rule:** Never use `*Sync` methods (e.g., `readFileSync`) in a web server after the initial boot phase.

## Interview Questions

1. **How can Node.js handle 10,000 concurrent requests on a single thread?** — By not blocking on I/O. When Node.js makes a database query, it hands the request to the OS and registers a callback. The main thread immediately moves on to the next request. When the DB responds, the callback is added to the Event Queue and executed by the Event Loop.

2. **What is the difference between `setImmediate` and `setTimeout(fn, 0)`?** — `setTimeout` runs in the Timers phase (beginning of the loop). `setImmediate` runs in the Check phase (after the Poll phase). If called inside an I/O callback, `setImmediate` is guaranteed to execute *before* any timers, because the Check phase immediately follows the Poll phase.

3. **What is `process.nextTick()`?** — It schedules a callback to execute immediately after the current operation completes, *before* the Event Loop continues to the next phase. It has the highest priority of all async operations, even higher than Promises. Overusing it can starve the Event Loop.

## References
- [Node.js Docs: The Event Loop](https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/)
