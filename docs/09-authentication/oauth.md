# OAuth & Third-Party Authentication

> Implementing "Sign in with Google", "Sign in with GitHub", etc.

## What is OAuth 2.0?

OAuth is an authorization framework that allows an application to obtain limited access to user accounts on an HTTP service (like Google or GitHub). 

From a user's perspective, it prevents them from having to create yet another password. From a developer's perspective, it offloads the immense responsibility of securely storing passwords to a tech giant.

## The OAuth Flow (Authorization Code Grant)

```mermaid
sequenceDiagram
    participant User
    participant Your App
    participant Google (Auth Server)
    
    User->>Your App: Clicks "Login with Google"
    Your App->>Google: Redirects User to Google with Client ID
    Google->>User: Asks "Do you trust this app?"
    User->>Google: Clicks "Yes"
    Google->>Your App: Redirects back with an "Authorization Code"
    Your App->>Google: (Backend) Sends Code + Client Secret
    Google->>Your App: Returns Access Token
    Your App->>Google: Uses Token to get User's Email/Name
    Your App->>Your App: Creates user in DB, issues session cookie
```

## Why do we need the "Authorization Code" step?

Why doesn't Google just send the Access Token immediately in step 5?

If Google sent the token in the URL redirect (e.g., `yourapp.com/callback?token=abc`), the token would be visible in the user's browser history, server logs, and could be stolen.

Instead, Google sends a short-lived, single-use **Authorization Code**. The browser passes this code to your backend. Your backend then makes a secure, server-to-server request to Google, attaching your highly confidential **Client Secret**, to exchange the code for the actual Access Token. The token never touches the browser.

## Implementation (Passport.js)

For Express apps, `passport` is the industry standard for handling OAuth.

```typescript
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/auth/google/callback"
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      // 1. Check if user already exists
      let user = await db.users.findOne({ googleId: profile.id });
      
      if (!user) {
        // 2. If not, create them
        user = await db.users.create({
          googleId: profile.id,
          name: profile.displayName,
          email: profile.emails[0].value,
        });
      }
      
      // 3. Pass user to Passport (which will serialize it into the session)
      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }
));

// Routes
app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

app.get('/auth/google/callback', 
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req, res) => {
    // Successful authentication, redirect home.
    res.redirect('/');
  }
);
```

## Implementation (Next.js)

For Next.js apps, `NextAuth.js` (now Auth.js) is the standard.

```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import prisma from "@/lib/prisma"

const handler = NextAuth({
  adapter: PrismaAdapter(prisma), // Automatically creates users in DB!
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
})

export { handler as GET, handler as POST }
```

## Interview Questions

1. **What is the difference between OAuth and OpenID Connect (OIDC)?** — OAuth is strictly an *authorization* framework (granting access to APIs). It doesn't inherently tell you *who* the user is. OpenID Connect is an identity layer built on top of OAuth 2.0 that provides a standard way to verify the user's identity (authentication) and get their profile information (via an ID Token).

2. **Why should you keep the `client_secret` on the backend?** — If you put the `client_secret` in a React/Next.js frontend app, anyone can inspect the network requests or JavaScript bundle, steal the secret, and impersonate your application to Google, potentially accessing all your users' data.

## Checklist

- [ ] Client ID and Client Secret stored securely in `.env`
- [ ] Callbacks URLs strictly defined in the OAuth provider's dashboard (to prevent redirect attacks)
- [ ] Database schema accounts for users without passwords (using `providerId` instead)
- [ ] Email uniqueness verified before linking accounts

## References
- [OAuth 2.0 Simplified](https://aaronparecki.com/oauth-2-simplified/)
- [Passport.js Documentation](https://www.passportjs.org/)
- [NextAuth.js Documentation](https://next-auth.js.org/)


## Commands & Suggestions

### Installation (Passport.js Google OAuth)
```bash
npm install passport passport-google-oauth20 express-session
npm install -D @types/passport @types/passport-google-oauth20
```

### Practical Suggestions
- **Next-Auth / Auth.js:** If you are using Next.js, do not manually implement Passport.js. Use `next-auth` (`npm install next-auth`). It handles OAuth flows, callbacks, and session management automatically.
- **State Parameter:** Always use the `state` parameter during OAuth flows to prevent CSRF attacks. Most modern libraries (like next-auth) handle this under the hood, but verify it if rolling your own.

