# JWT vs Sessions

> Choosing the right authentication architecture for your application.

Authentication is about proving *who* you are. The two primary ways to maintain this identity across HTTP (which is stateless) are Sessions (stateful) and JWTs (stateless).

---

## 1. Session-Based Authentication (Stateful)

The traditional and highly secure approach.

### How it works
1. User submits email/password.
2. Server verifies and creates a "session" object in a database or Redis.
3. Server generates a random string (Session ID) and sends it to the browser as a cookie (`Set-Cookie: session_id=abc123`).
4. On every subsequent request, the browser sends the cookie.
5. Server looks up `abc123` in Redis. If found, the user is authenticated.

### Code Example (Express)
```typescript
import session from 'express-session';
import RedisStore from 'connect-redis';

app.use(session({
  store: new RedisStore({ client: redisClient }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true, // Prevents XSS attacks from stealing the cookie
    maxAge: 1000 * 60 * 60 * 24 // 1 day
  }
}));

// Login
app.post('/login', (req, res) => {
  const user = authenticateUser(req.body);
  req.session.userId = user.id; // Saves to Redis automatically
  res.send('Logged in');
});
```

**Pros:**
- **Instant Revocation**: If a user's account is compromised, you delete their session from Redis. They are instantly logged out.
- **Secure by default**: `httpOnly` cookies cannot be accessed by JavaScript (XSS).
- **No data leakage**: The token (`abc123`) means nothing. All user data stays on the server.

**Cons:**
- Requires a centralized store (Redis) if you have multiple backend servers.
- Doesn't work well if your frontend is a mobile app (mobile apps don't handle cookies as easily as browsers).

---

## 2. JWT (JSON Web Tokens) (Stateless)

The modern, highly scalable approach, often misused.

### How it works
1. User submits email/password.
2. Server verifies and creates a JSON object with user data: `{ id: 1, role: "admin" }`.
3. Server signs this JSON using a secret key, creating a JWT (`Header.Payload.Signature`).
4. Server sends the JWT to the client.
5. Client stores it and sends it in the `Authorization: Bearer <token>` header on every request.
6. Server verifies the signature. No database lookup required!

### Code Example
```typescript
import jwt from 'jsonwebtoken';

// Login
app.post('/login', (req, res) => {
  const user = authenticateUser(req.body);
  
  // Create token
  const token = jwt.sign(
    { id: user.id, role: user.role }, 
    process.env.JWT_SECRET,
    { expiresIn: '15m' } // VERY IMPORTANT!
  );
  
  res.json({ token });
});
```

**Pros:**
- **Stateless**: The server doesn't need to store anything. Great for serverless or microservices.
- **Mobile friendly**: Easy to use in iOS/Android apps.

**Cons:**
- **Cannot be revoked easily**: Once a JWT is issued, it is valid until it expires. If a user is banned, their token still works!
- **Data leakage**: Anyone can decode the payload of a JWT (it's base64 encoded, not encrypted). Never put passwords or sensitive data in a JWT.
- **Storage security**: If stored in `localStorage` in the browser, any XSS attack can steal the token.

---

## 3. The Hybrid Approach (Refresh Tokens)

Because JWTs cannot be revoked, they must have a very short lifespan (e.g., 15 minutes). But you don't want users logging in every 15 minutes. The solution is Refresh Tokens.

1. **Access Token (JWT)**: Short-lived (15m). Used for API requests.
2. **Refresh Token (Opaque string)**: Long-lived (7 days). Stored in the database. Used *only* to get a new Access Token.

If a user is banned, you delete their Refresh Token from the database. In maximum 15 minutes, their Access Token expires, and they cannot get a new one.

---

## Decision Matrix

- **Traditional Web App (Next.js/React + Same Domain API)**: Use Session Cookies. They are more secure and easier to manage. (Libraries: `next-auth`, `iron-session`).
- **Mobile App + Web App + External API**: Use JWTs with Refresh Tokens.
- **Microservices Architecture**: Use JWTs (API Gateway verifies refresh token and issues short-lived JWTs to internal services).

## Interview Questions

1. **Why is storing a JWT in `localStorage` dangerous?** — Any JavaScript running on the page can access `localStorage`. If your app has an XSS vulnerability (e.g., rendering user input without sanitizing it), an attacker can execute a script to steal the token and impersonate the user.

2. **How do you invalidate a JWT?** — You fundamentally can't invalidate a stateless JWT before it expires. The accepted pattern is to keep the JWT expiration very short (e.g., 15 minutes) and use a stateful, revokable Refresh Token to generate new JWTs.

3. **What is an `httpOnly` cookie?** — A cookie setting that tells the browser, "Do not allow JavaScript (e.g., `document.cookie`) to read this cookie." It prevents XSS attacks from stealing session identifiers.

## References
- [Stop using JWT for sessions](http://cryto.net/~joepie91/blog/2016/06/13/stop-using-jwt-for-sessions/)
- [JWT.io](https://jwt.io/)


## Commands & Suggestions

### Installation (JWT)
```bash
npm install jsonwebtoken bcrypt
npm install -D @types/jsonwebtoken @types/bcrypt
```

### Practical Suggestions
- **Store JWTs Securely:** Never store a JWT in `localStorage`! It is vulnerable to XSS attacks. Store the JWT in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie.
- **Short Expiry:** Set access tokens to expire quickly (e.g., 15 minutes) and implement a Refresh Token mechanism. This limits the damage if an access token is intercepted.

