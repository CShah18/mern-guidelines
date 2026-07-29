# Streams & Buffers

> Handling large data efficiently in Node.js without crashing your server's memory.

## 1. Buffers (Memory Chunks)

A Buffer is a way to handle raw binary data in Node.js. JavaScript historically had no mechanism for reading or manipulating streams of binary data (though `Uint8Array` exists now). 

```javascript
// Create a buffer from a string
const buf1 = Buffer.from('Hello World');
console.log(buf1); // <Buffer 48 65 6c 6c 6f 20 57 6f 72 6c 64>
console.log(buf1.toString()); // 'Hello World'

// Allocate an empty buffer of 10 bytes
const buf2 = Buffer.alloc(10);
```

**Why they matter:** When Node.js reads a file or receives a network packet, it doesn't get a string; it gets raw bytes (a Buffer).

## 2. Streams (Flowing Data)

If you read a 2GB file into a Buffer, your Node.js process consumes 2GB of RAM. If 5 users request that file, your server crashes from Out Of Memory (OOM).

**Streams solve this.** They process data piece by piece (chunk by chunk).

### Types of Streams
1. **Readable**: Data can be read (e.g., `fs.createReadStream`, `req`).
2. **Writable**: Data can be written (e.g., `fs.createWriteStream`, `res`).
3. **Duplex**: Both readable and writable (e.g., TCP socket).
4. **Transform**: Duplex streams that modify data as it passes through (e.g., `zlib.createGzip`).

### The Wrong Way (Memory Hog)

```javascript
const fs = require('fs');
const http = require('http');

const server = http.createServer((req, res) => {
  // ❌ BAD: Loads entire 2GB video into RAM before sending
  fs.readFile('./video.mp4', (err, data) => {
    res.end(data);
  });
});
```

### The Right Way (Streams)

```javascript
const fs = require('fs');
const http = require('http');

const server = http.createServer((req, res) => {
  // ✅ GOOD: Reads small chunks and immediately sends them to the client.
  // RAM usage stays low (~64KB) regardless of file size.
  const readStream = fs.createReadStream('./video.mp4');
  
  // 'pipe' automatically handles backpressure (if the client reads slower than the disk)
  readStream.pipe(res);
});
```

## 3. Pipelines (Modern Streaming)

The modern way to handle streams safely (handling errors properly) is the `stream/promises` pipeline API.

```javascript
import { pipeline } from 'stream/promises';
import { createReadStream, createWriteStream } from 'fs';
import { createGzip } from 'zlib';

async function compressFile() {
  try {
    await pipeline(
      createReadStream('input.txt'), // Readable
      createGzip(),                  // Transform
      createWriteStream('input.txt.gz') // Writable
    );
    console.log('Compression successful');
  } catch (err) {
    console.error('Pipeline failed', err);
  }
}
```

## Interview Questions

1. **What is a Buffer in Node.js?** — A temporary memory allocation for chunks of raw binary data. It's how Node.js interacts with I/O before converting it to strings or other data types.

2. **Why use Streams instead of `fs.readFile`?** — `readFile` loads the entire file into RAM. Streams process the file chunk-by-chunk, allowing you to handle files much larger than the available RAM and keeping memory consumption flat.

3. **What is backpressure in streams?** — Backpressure occurs when the writable stream (e.g., a slow network connection) cannot process data as fast as the readable stream (e.g., a fast SSD) is providing it. The `pipe()` method automatically handles this by pausing the readable stream until the writable stream drains.

## Checklist

- [ ] Used streams for handling files larger than a few megabytes
- [ ] Avoided `fs.readFileSync` and `fs.readFile` for large files
- [ ] Used `pipeline` instead of `.pipe()` to ensure errors are caught and streams are closed properly

## References
- [Node.js Streams](https://nodejs.org/api/stream.html)
- [Node.js Buffers](https://nodejs.org/api/buffer.html)
