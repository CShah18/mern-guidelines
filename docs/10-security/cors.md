# CORS (Cross-Origin Resource Sharing)

> Understanding and configuring browser security policies for your API.

## The Same-Origin Policy

By default, web browsers enforce the **Same-Origin Policy**. This means a script running on `https://frontend.com` cannot make an AJAX/fetch request to `https://api.backend.com` because the "origins" (protocol + domain + port) are different.

This protects the user. If they are logged into their bank, and they visit `malicious.com`, the script on `malicious.com` cannot make a hidden request to `bank.com/transfer` because the browser will block it.

## What is CORS?

CORS is a mechanism that allows a server to explicitly tell the browser: "It is safe to allow `https://frontend.com` to access my resources."

The server does this by sending specific HTTP headers in its response, primarily `Access-Control-Allow-Origin`.

## Implementation in Express

Never use `app.use(cors())` without arguments in production. This sets `Access-Control-Allow-Origin: *`, which means *any* website on the internet can call your API using the user's browser.

### The Correct Configuration

```typescript
import cors from 'cors';

const whitelist = ['https://www.myapp.com', 'https://admin.myapp.com'];

// In development, allow localhost.
if (process.env.NODE_ENV !== 'production') {
  whitelist.push('http://localhost:3000');
}

const corsOptions = {
  origin: (origin, callback) => {
    // If the origin is in the whitelist, or if there is no origin (e.g., a mobile app or Postman)
    if (!origin || whitelist.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true, // MUST be true if you are using Cookies/Sessions!
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
```

## The Preflight Request (OPTIONS)

If a browser makes a "complex" request (e.g., sending JSON data via POST, or sending custom headers like `Authorization`), it doesn't send the request immediately. 

Instead, it sends a preliminary `OPTIONS` request (the "preflight") to ask the server, "Are you going to accept this?" If the server responds with the correct CORS headers, the browser *then* sends the actual POST request.

This is why you often see two network requests in your browser dev tools for a single fetch call.

## Interview Questions

1. **Why does my API work in Postman but fail in the browser with a CORS error?** — CORS is a *browser* security feature. Postman, mobile apps, and curl commands are not browsers; they don't enforce the Same-Origin Policy. Therefore, the server processes the request normally. The browser blocks the response if the CORS headers are missing.

2. **If my API is public, is it safe to use `*` for the origin?** — Yes, if your API does not use cookies for authentication (e.g., it uses JWTs in the `Authorization` header). If you use cookies, the browser will refuse to send them if the origin is `*`. You must explicitly specify the origin and set `credentials: true`.

3. **What is a Preflight request?** — An `OPTIONS` request sent automatically by the browser before a complex cross-origin request to verify that the server permits the actual request's method and headers.

## Checklist

- [ ] CORS configured with a strict whitelist of allowed domains in production
- [ ] `credentials: true` enabled if using Session cookies
- [ ] `*` wildcard origin avoided in production unless the API is explicitly public
- [ ] Postman used to test API endpoints independently of browser CORS issues

## References
- [MDN Web Docs: CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)


## Commands & Suggestions

### Installation
```bash
npm install cors
npm install -D @types/cors
```

### Practical Suggestions
- **Never use `origin: '*'` in production:** This defeats the entire purpose of CORS. Always specify exact origins (e.g., `origin: 'https://mywebsite.com'`).
- **Dynamic Origins:** If you need multiple allowed origins (e.g., a staging site and a production site), pass a function to the `origin` configuration to dynamically check against a whitelist of domains.

