# Child Processes & Worker Threads

> Scaling Node.js beyond a single thread for CPU-intensive tasks.

## The Problem

Node.js is incredibly fast for I/O operations (network, database, files) because it delegates them to the OS. 

However, if you run **CPU-bound tasks** (e.g., video encoding, heavy image processing, complex cryptography, or parsing massive JSON arrays) directly in your Node.js server, **you block the Event Loop**. While that math is calculating, no other users can connect or get responses.

## Solution 1: Child Processes (Heavy Isolation)

Child processes spin up entirely new instances of Node.js (or other programs). They have their own memory space and V8 engine. Communication happens via IPC (Inter-Process Communication) messaging.

### Types of Child Processes

1. **`exec`**: Runs a shell command, buffers the output, and returns it all at once. Good for small outputs.
2. **`spawn`**: Runs a command and returns a stream. Good for large data (e.g., processing a massive log file).
3. **`fork`**: A special version of `spawn` specifically for spawning new Node.js processes. Sets up an IPC channel automatically.

### Example: Using `fork` for a heavy task

```javascript
// server.js
const { fork } = require('child_process');
const express = require('express');
const app = express();

app.get('/heavy-task', (req, res) => {
  // 1. Spin up a separate Node process
  const child = fork('./heavy-worker.js');
  
  // 2. Send it data to process
  child.send({ task: 'calculatePrimes', limit: 10000000 });
  
  // 3. Listen for the result
  child.on('message', (result) => {
    res.json(result);
    child.kill(); // Clean up
  });
});
```

```javascript
// heavy-worker.js
process.on('message', (msg) => {
  if (msg.task === 'calculatePrimes') {
    // This blocks THIS process's event loop, but the main server is safe!
    const result = doHeavyMath(msg.limit); 
    process.send({ status: 'done', data: result });
  }
});
```

## Solution 2: Worker Threads (Lightweight)

Introduced in Node 10, Worker Threads share the same process memory (unlike child processes) but run on separate threads within the V8 engine. They are significantly lighter and faster to spin up than child processes.

**Rule of thumb:** 
- Use Child Processes to run non-Node.js scripts (Python, bash) or completely isolate memory.
- Use Worker Threads for executing CPU-intensive JavaScript tasks.

### Example: Worker Threads

```javascript
// server.js
const { Worker } = require('worker_threads');
const express = require('express');
const app = express();

app.get('/heavy-task', (req, res) => {
  return new Promise((resolve, reject) => {
    // Spin up a thread
    const worker = new Worker('./worker.js', { 
      workerData: { limit: 10000000 } 
    });
    
    worker.on('message', resolve);
    worker.on('error', reject);
    worker.on('exit', (code) => {
      if (code !== 0) reject(new Error(`Worker stopped with exit code ${code}`));
    });
  }).then(data => res.json(data));
});
```

```javascript
// worker.js
const { parentPort, workerData } = require('worker_threads');

// Do heavy math
const result = doHeavyMath(workerData.limit);

// Send back to main thread
parentPort.postMessage({ status: 'done', data: result });
```

## PM2 Cluster Mode (Process Scaling)

If you just want to scale your API to use all CPU cores (not offload a specific task), use PM2 Cluster Mode. It runs multiple instances of your entire application and load-balances traffic between them.

```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'my-api',
    script: './server.js',
    instances: 'max', // Spins up one process per CPU core
    exec_mode: 'cluster'
  }]
}
```

## Interview Questions

1. **How do you handle CPU-intensive tasks in Node.js?** — Never run them on the main thread. Offload them to a Worker Thread (for JS tasks) or a Child Process (for external scripts), or use a dedicated microservice/message queue (like Redis + BullMQ) for background jobs.

2. **What is the difference between Child Processes and Worker Threads?** — Child processes run in completely separate memory spaces and OS processes. They are heavy. Worker threads run inside the same Node.js process and can share memory (via SharedArrayBuffer). They are lighter and faster to boot.

## Checklist

- [ ] Identified CPU-bound tasks (hashing, image processing, complex math)
- [ ] Offloaded CPU-bound tasks to Worker Threads or job queues
- [ ] Application scales across multiple cores using PM2 or Kubernetes replicas

## References
- [Node.js Child Processes](https://nodejs.org/api/child_process.html)
- [Node.js Worker Threads](https://nodejs.org/api/worker_threads.html)
