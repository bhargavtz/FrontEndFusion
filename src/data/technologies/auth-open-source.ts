import type { Technology } from "./types";

export const authOpenSource: Technology[] = [
  {
    slug: "better-auth",
    name: "Better Auth",
    domain: "auth",
    level: "Intermediate",
    featured: true,
    summary:
      "A TypeScript-first auth framework you host yourself: database-backed sessions, social providers, and plugins for passkeys, 2FA, and organisations.",
    what:
      "Better Auth is an open-source authentication framework that runs inside your own Next.js app and your own database. You define one server instance with betterAuth() that owns users, sessions, accounts, and provider config; it exposes every endpoint under a single catch-all route, plus a typed client that calls those endpoints from React.",
    why:
      "Hosted auth services are quick to start but keep user records, session policy, and pricing outside your control. Writing auth from scratch means implementing password hashing, session rotation, OAuth state checks, and email verification yourself — the four places where home-grown auth usually breaks. Better Auth is the middle path: your database and your deploy, with the security-critical code maintained as a library.",
    how:
      "betterAuth({ database, emailAndPassword, socialProviders, plugins }) returns an instance whose handler answers every auth request at /api/auth/[...all]. The browser client (createAuthClient from better-auth/react) posts to that route and keeps the session in a reactive store, so components re-render on sign-in and sign-out. On the server, auth.api.getSession({ headers }) reads the signed session cookie, looks up the session row, and returns the user or null. Every page, Server Action, and Route Handler calls it independently, because anything the browser claims can be forged. Because sessions are database rows behind an opaque cookie, revoking access is a delete rather than waiting for a JWT to expire.",
    prerequisites: ["javascript", "react", "nextjs", "forms-validation"],
    roadmap: [
      "Install the CLI, generate the schema, and run the migration against your database",
      "Configure email/password with a minimum length and email verification",
      "Add GitHub and Google as social providers with a fixed callback URL",
      "Read the session in a Server Component and redirect signed-out users",
      "Add the nextCookies plugin so Server Actions can set the session cookie",
      "Layer plugins: passkeys, two-factor, then organisations with roles",
      "Replace cookie-only proxy checks with a server-side session check on every protected action",
    ],
    concepts: [
      "One catch-all route owns the whole auth surface",
      "Database sessions vs stateless JWTs",
      "Opaque session token in an HttpOnly cookie",
      "auth.api.getSession({ headers }) as the server source of truth",
      "Reactive session store on the client (useSession)",
      "Cookie cache: a short-lived signed copy of the session to skip a DB read",
      "nextCookies plugin for Server Action cookie writes",
      "Plugins as composable features (passkey, twoFactor, organization, admin)",
      "Optimistic proxy checks vs authoritative server checks",
    ],
    examples: [
      {
        title: "Session-aware header and sign-in form",
        language: "html",
        code: `<div id="app" style="font-family:system-ui;max-width:380px"></div>

<script>
  // Stands in for authClient.useSession(): one store, many subscribers.
  let session = null;
  const listeners = new Set();
  const setSession = (next) => { session = next; listeners.forEach((fn) => fn()); };

  function render() {
    const app = document.getElementById('app');
    app.innerHTML = session
      ? \`<header style="display:flex;justify-content:space-between;align-items:center;gap:12px">
           <strong>\${session.user.email}</strong>
           <button id="out">Sign out</button>
         </header>
         <p style="color:#15803d;font-size:13px">Session cookie: HttpOnly</p>\`
      : \`<form id="in" style="display:grid;gap:10px">
           <h1 style="font-size:18px;margin:0">Sign in</h1>
           <input name="email" type="email" autocomplete="username" required placeholder="you@example.com" />
           <input name="password" type="password" autocomplete="current-password" required placeholder="Password" />
           <p id="err" role="alert" style="color:#b91c1c;margin:0;min-height:1.2em"></p>
           <button>Sign in</button>
         </form>\`;

    const form = document.getElementById('in');
    if (!form) {
      document.getElementById('out').onclick = () => setSession(null);
      return;
    }
    form.onsubmit = async (event) => {
      event.preventDefault();
      const button = form.querySelector('button');
      button.disabled = true;
      button.textContent = 'Signing in...';
      // The real call: await authClient.signIn.email({ email, password })
      await new Promise((resolve) => setTimeout(resolve, 600));
      if (form.email.value.includes('@')) setSession({ user: { email: form.email.value } });
      else document.getElementById('err').textContent = 'Invalid email or password.';
    };
  }

  listeners.add(render);
  render();
</script>`,
        explanation: [
          "The store is the client-side mirror of the session the server already created; it never decides access on its own.",
          "One message for every credential failure avoids telling an attacker which emails have accounts.",
          "The pending state disables the button, so a double submit cannot fire two sign-in requests.",
          "With the real client this whole block is authClient.useSession() plus authClient.signIn.email(), and the hook re-renders on sign-out in another tab.",
        ],
      },
      {
        title: "Server instance and the catch-all route",
        language: "ts",
        code: `// lib/auth.ts
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { organization, twoFactor } from "better-auth/plugins";
import { Pool } from "pg";

export const auth = betterAuth({
  database: new Pool({ connectionString: process.env.DATABASE_URL }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: { enabled: true, minPasswordLength: 12 },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  plugins: [organization(), twoFactor(), nextCookies()],
});

export type Session = typeof auth.$Infer.Session;

// app/api/auth/[...all]/route.ts
// import { toNextJsHandler } from "better-auth/next-js";
// export const { GET, POST } = toNextJsHandler(auth);`,
        explanation: [
          "Not runnable here: it needs a Postgres instance, a secret, and OAuth credentials (all server-side).",
          "Passing a database client means Better Auth writes users, sessions, and accounts into tables you own; the CLI generates that schema.",
          "Cookie cache keeps the session payload in a signed cookie for a few minutes so most requests skip the session table, while revocation still takes effect on the next refresh.",
          "nextCookies() must be last in the plugin array — it captures Set-Cookie headers that Server Actions would otherwise drop.",
          "The route file exports GET and POST; nothing else in the app talks to the auth database directly.",
        ],
      },
      {
        title: "Client hooks and the server boundary",
        language: "tsx",
        code: `"use client";

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
});

export function SignInButtons() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <p>Checking session…</p>;
  if (session) {
    return (
      <button onClick={() => authClient.signOut()}>
        Sign out {session.user.email}
      </button>
    );
  }

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <button onClick={() => authClient.signIn.social({ provider: "github" })}>
        Continue with GitHub
      </button>
      <button
        onClick={() =>
          authClient.signIn.email({ email: "demo@example.com", password: "correct horse battery" })
        }
      >
        Sign in with email
      </button>
    </div>
  );
}`,
        explanation: [
          "Not runnable here: every call posts to /api/auth/[...all] on your own server.",
          "useSession subscribes to the shared store, so the header, a settings page, and this button all update from one sign-in.",
          "signIn.social performs a full-page redirect to the provider and back; the session is created on the callback, not in this component.",
          "This component can hide UI, but it cannot grant access — the page that renders private data checks the session server-side.",
        ],
      },
      {
        title: "proxy.ts in Next.js 16: optimistic vs authoritative",
        language: "ts",
        code: `// proxy.ts — Next.js 16 renamed middleware to proxy; it runs on the Node.js runtime.
import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Cheap check: is a session cookie present? Good for redirecting early.
export async function proxy(request: NextRequest) {
  const hasCookie = getSessionCookie(request);
  if (!hasCookie) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/settings/:path*"] };

// lib/session.ts — the authoritative check, imported by pages and actions.
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("UNAUTHENTICATED");
  return session;
}`,
        explanation: [
          "getSessionCookie only tests for the cookie's existence — it does not validate it, so anyone can forge one and pass this check.",
          "That makes the proxy a UX optimisation (fast redirect, no flash of a protected page), never the security boundary.",
          "requireUser lives in its own module, not in proxy.ts, so pages, Server Actions, and Route Handlers can import it without pulling in proxy code.",
          "Next.js 16 proxy defaults to the Node.js runtime, so a full getSession call is technically possible here — still prefer one authoritative check close to the data over two.",
        ],
      },
    ],
    advanced: [
      "Server-side enforcement per operation: call auth.api.getSession in the Route Handler that mutates data, then check ownership or role before the write — a proxy redirect protects none of it.",
      "Organisation roles from the organization plugin land on the session as activeOrganizationId and member role; check them in the server handler, since role claims in a cookie are only as good as the signature behind them.",
      "Two-factor and passkey plugins add steps to the same session lifecycle: a signed-in-but-unverified state exists, so gate sensitive routes on session.user.twoFactorEnabled rather than on session truthiness.",
      "Session management endpoints (list, revoke, revoke-others) turn sign-out everywhere into a real feature; store a device label on the session row so the list is meaningful to humans.",
      "Custom fields via user.additionalFields extend the session payload with typed data, and the type flows into auth.$Infer.Session so the client and server agree.",
      "Hooks (databaseHooks, before/after) are where you audit-log sign-ins, block disposable domains, or link an OAuth account to an existing user by verified email — deliberately, because auto-linking on unverified email is an account-takeover path.",
    ],
    bestPractices: [
      "Treat auth.api.getSession as the only source of truth; never trust a client-provided user id, email, or role.",
      "Generate and run the CLI migration in CI so the auth schema is versioned like any other table.",
      "Use a fixed baseURL and register exact callback URLs; wildcards widen your redirect surface.",
      "Keep the nextCookies plugin last so Server Action cookie writes are not lost.",
      "Validate any next= or redirectTo= parameter against a same-origin allowlist before navigating.",
      "Set a strong BETTER_AUTH_SECRET per environment and rotate it with a plan for invalidating sessions.",
    ],
    mistakes: [
      "Relying on getSessionCookie in proxy.ts as the only gate, so a hand-written cookie opens the dashboard.",
      "Calling getSession in a Client Component and using the result to decide what data to fetch — the browser controls that input.",
      "Forgetting the nextCookies plugin and then debugging why sign-out in a Server Action leaves the cookie in place.",
      "Leaving the database schema ungenerated, so the first sign-up fails with a missing-table error in production.",
      "Returning the raw session object to the client, including fields the UI never needs.",
      "Redirecting to request.url's origin from a query param without checking it, which turns the sign-in flow into an open redirect.",
    ],
    performance: [
      "Enable cookieCache so ordinary requests skip a session table read; keep maxAge short (minutes) so revocation stays responsive.",
      "Read the session once per request in a cached helper (React cache or a request-scoped memo) instead of once per component.",
      "Keep social provider redirects on your own origin and preconnect to the provider so the round trip starts sooner.",
      "Do not put a database call in proxy.ts for every request — it runs before rendering, so a slow query delays the whole page.",
      "Revoke or expire stale sessions on a schedule; an unbounded session table slowly degrades the lookup every request depends on.",
    ],
    useCases: [
      "A SaaS app that must keep user records in its own Postgres for compliance.",
      "A Next.js product adding Google and GitHub sign-in in an afternoon without an external identity vendor.",
      "A B2B tool using the organization plugin for teams, invitations, and per-team roles.",
      "A consumer app shipping passkeys and TOTP as a second factor on the same session model.",
    ],
    interview: [
      {
        q: "Why does Better Auth store sessions in your database instead of issuing a JWT?",
        a: "A database session can be revoked instantly — deleting the row ends access on the next request. A JWT stays valid until it expires, so revocation needs a denylist or very short lifetimes. The trade-off is one lookup per request, which the cookie cache softens.",
      },
      {
        q: "What exactly does the session cookie contain, and why is that safe?",
        a: "An opaque, signed token that identifies a session row; the user data lives in the database, not in the cookie. Because it is HttpOnly, script cannot read it, and because every request is verified server-side, a forged value fails the lookup.",
      },
      {
        q: "Why is a proxy.ts redirect not enough to protect /dashboard?",
        a: "The proxy only decides whether to render a route. The data behind it is still reachable through a direct API call, a cached response, or a Server Action, and a presence-only cookie check is trivially spoofed. Authorisation belongs next to the data.",
      },
      {
        q: "What breaks if you omit the nextCookies plugin?",
        a: "Server Actions run outside the route handler, so a Set-Cookie header produced by something like signOut has nowhere to go. The plugin forwards those headers through Next's cookies() API, which is the only way to set a cookie from an action.",
      },
    ],
    exercises: [
      "Wire email/password plus GitHub, then confirm the session survives a full page reload and a new tab.",
      "Add a proxy.ts that redirects signed-out users away from /dashboard, then bypass it with a hand-written cookie and prove the page still refuses to render data.",
      "Add the two-factor plugin and gate a settings page on the second factor being verified.",
      "Build a sessions list with device labels and a revoke button, then verify the revoked session fails on the next request.",
      "Link an OAuth account only when the provider reports a verified email, and write the audit hook that records the link.",
    ],
    docs: [
      { label: "Better Auth — Introduction", href: "https://www.better-auth.com/docs" },
      { label: "Better Auth — Next.js integration", href: "https://www.better-auth.com/docs/integrations/next" },
      { label: "Better Auth — Session management", href: "https://www.better-auth.com/docs/concepts/session-management" },
      { label: "Next.js — Authentication guide", href: "https://nextjs.org/docs/app/guides/authentication" },
      { label: "Next.js — proxy.ts", href: "https://nextjs.org/docs/app/api-reference/file-conventions/proxy" },
    ],
    related: ["authjs", "supabase-auth", "auth-ui", "nextjs", "frontend-security"],
    projects: ["auth-interface"],
  },
  {
    slug: "authjs",
    name: "Auth.js (NextAuth v5)",
    domain: "auth",
    level: "Intermediate",
    summary:
      "The framework-agnostic auth library for Next.js: OAuth providers, credentials, magic links, adapters, and a single auth() call on the server.",
    what:
      "Auth.js is the library formerly known as NextAuth, now on version 5 with a single NextAuth() config that returns handlers, auth, signIn, and signOut. It handles the OAuth dance, email links, credentials checks, session storage, and CSRF tokens for you across Next.js, SvelteKit, and Express.",
    why:
      "OAuth is a sequence of redirects, state values, code exchanges, and token refreshes that is easy to get subtly wrong. Auth.js encodes that sequence once, with a provider catalogue of hundreds of services, so adding Google sign-in is a config entry rather than a flow you reimplement per app.",
    how:
      "NextAuth(config) returns four things. handlers mount at app/api/auth/[...nextauth]/route.ts and own every callback URL. signIn and signOut start a flow from a Server Action or client helper. auth() is the important one: on the server it reads the session, and wrapped around a proxy function it runs your guard before rendering. Sessions come in two shapes — a signed JWT cookie (no adapter needed, stateless) or a database row (adapter plus database, revocable). Callbacks are where identity becomes authorisation: jwt and session shape the token, signIn can reject a user, and authorized decides access in the proxy.",
    prerequisites: ["javascript", "react", "nextjs", "typescript"],
    roadmap: [
      "Configure one OAuth provider and mount the catch-all route",
      "Read the session with auth() in a Server Component",
      "Add sign-in and sign-out Server Actions with a validated redirect",
      "Choose JWT or database sessions and understand the trade-off",
      "Add Credentials for email/password with a real hash comparison",
      "Shape the session with jwt and session callbacks to include a role",
      "Guard routes in proxy.ts and enforce roles again in the handler",
    ],
    concepts: [
      "providers array: OAuth, Credentials, Email (magic link)",
      "Adapter (Prisma, Drizzle, Supabase) for database sessions",
      "JWT sessions vs database sessions",
      "handlers, auth, signIn, signOut from one NextAuth() call",
      "auth() in Server Components, Server Actions, and Route Handlers",
      "Callbacks: jwt, session, signIn, redirect, authorized",
      "Built-in CSRF token on the sign-in POST",
      "Role-based access control over session.user",
    ],
    examples: [
      {
        title: "Session-aware nav with a safe return path",
        language: "html",
        code: `<div id="app" style="font-family:system-ui;max-width:380px"></div>

<script>
  // Stands in for auth() — on the server this is a cookie read, not a promise we invent.
  const fakeAuth = () => Promise.resolve(window.__session ?? null);
  const listeners = new Set();
  const update = () => listeners.forEach((fn) => fn());

  function safeNext(raw) {
    // Only a relative path on this origin is allowed.
    if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/dashboard";
    return raw;
  }

  async function render() {
    const app = document.getElementById('app');
    const session = await fakeAuth();
    if (session) {
      app.innerHTML = \`<div style="display:flex;justify-content:space-between;align-items:center">
          <span>Signed in as <strong>\${session.user.name}</strong></span>
          <button id="out">Sign out</button>
        </div>\`;
      document.getElementById('out').onclick = () => { window.__session = null; render(); };
      return;
    }
    app.innerHTML = \`<div style="display:grid;gap:10px">
        <p style="margin:0">You are signed out.</p>
        <label for="next" style="font-size:13px;color:#475569">After sign-in, go to:</label>
        <input id="next" value="\${safeNext(location.hash.slice(1))}" />
        <button id="in">Sign in with GitHub</button>
        <p id="msg" role="status" style="color:#64748b;font-size:13px;margin:0"></p>
      </div>\`;
    document.getElementById('in').onclick = () => {
      const target = safeNext(document.getElementById('next').value);
      document.getElementById('msg').textContent = 'Redirecting to provider, then back to ' + target;
      setTimeout(() => { window.__session = { user: { name: 'Ada' } }; render(); }, 900);
    };
  }

  listeners.add(render);
  location.hash = '/dashboard';
  render();
</script>`,
        explanation: [
          "auth() returns null or a session; the UI branches on that once, so there is no per-component session fetch.",
          "safeNext rejects //evil.com and absolute URLs, which is the open-redirect bug almost every NextAuth app ships at least once.",
          "The real flow is signIn('github', { redirectTo }) from a Server Action; the provider round trip creates the session cookie.",
          "Nothing here authorises anything — it renders the signed-in state. The dashboard page itself calls auth() and redirects when it is null.",
        ],
      },
      {
        title: "One config file, JWT session, role in the token",
        language: "ts",
        code: `// auth.ts (or src/auth.ts)
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { db } from "@/lib/db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({ clientId: process.env.GITHUB_ID, clientSecret: process.env.GITHUB_SECRET }),
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const email = String(raw?.email ?? "").toLowerCase();
        const user = await db.user.findUnique({ where: { email } });
        if (!user?.passwordHash) return null;
        const ok = await compare(String(raw?.password ?? ""), user.passwordHash);
        return ok ? { id: user.id, email: user.email, name: user.name, role: user.role } : null;
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/sign-in" },
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = (user as { role?: string }).role ?? "member";
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub!;
      session.user.role = token.role as string;
      return session;
    },
  },
});`,
        explanation: [
          "Not runnable here: it needs a database, an OAuth app, and a password hash to compare against.",
          "The same file exports handlers for the route, auth for reading the session, and signIn/signOut for actions.",
          "authorize must return null on any failure and never reveal which half was wrong; the type of the return value is what lands in the token.",
          "With the JWT strategy there is no session table, so the role in the token is a snapshot — changing a role in the database does not take effect until the token refreshes.",
          "Swapping in an adapter and strategy database gives revocable sessions at the cost of a lookup per request.",
        ],
      },
      {
        title: "Route handler, proxy wrapper, and an RBAC guard",
        language: "tsx",
        code: `// app/api/auth/[...nextauth]/route.ts
import { handlers } from "@/auth";
export const { GET, POST } = handlers;

// proxy.ts — Next.js 16 name. In 15.x this file was middleware.ts.
// export { auth as proxy } from "@/auth";   <-- runs auth() on every matched route

// app/admin/page.tsx
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in?next=/admin");
  if (session.user.role !== "admin") redirect("/dashboard");

  return <h1>Admin — {session.user.email}</h1>;
}`,
        explanation: [
          "The route handler exports GET and POST from the same handlers object; that pair owns every callback URL Auth.js generates.",
          "Exporting auth as proxy runs your JWT decode and authorized callback before the route renders — good for a fast redirect, not for data access.",
          "The page repeats the check because the proxy only gates rendering; a server action or fetch can still reach the data independently.",
          "redirect() throws a special signal, so it must not be wrapped in try/catch that swallows it.",
        ],
      },
    ],
    advanced: [
      "Database sessions with an adapter: the cookie carries a session token, the row carries the user, and deleting the row signs the user out everywhere — the right default for admin tools and anything with a revoke button.",
      "Split config for the edge: keep an auth.config.ts with providers that do not need Node APIs, then import the full config in auth.ts. That pattern exists because older middleware ran on the Edge runtime.",
      "The authorized callback centralises route rules: return false to redirect to sign-in, or a Response to rewrite; keep it coarse and enforce fine-grained roles in the page.",
      "Refresh tokens are rotated on the server with the provider; store them in the database when you need offline access, never in the session cookie.",
      "Account linking is a security decision: Auth.js will not merge by default, and trusting an unverified email to link accounts is the classic takeover bug.",
      "Extend the session type with module augmentation (declare module next-auth) so session.user.role is typed rather than cast at every call site.",
    ],
    bestPractices: [
      "Always pass an explicit redirectTo/safe next path and validate it against a same-origin allowlist.",
      "Use the Auth.js sign-in page (pages.signIn) instead of hand-posting to the callback, so the CSRF token is handled for you.",
      "Keep provider secrets in server-only env vars; AUTH_SECRET must be unique per environment.",
      "Check the role in the Server Action that performs the mutation, not only on the page that renders the button.",
      "Use Credentials only with a real password hash — the provider gives you no validation, no rate limiting, and no email verification.",
      "Pin the AUTH_URL so callbacks do not vary between preview and production deployments.",
    ],
    mistakes: [
      "Treating auth() returning a session as authorisation, then letting any signed-in user hit an admin Server Action.",
      "Trusting a next= query param and redirecting to it directly, which makes your domain an open redirect and a phishing hop.",
      "Using Credentials without hashing, or comparing plaintext because it worked in a demo.",
      "Expecting a role change to apply immediately while on JWT sessions with a seven-day maxAge.",
      "Adding an adapter but forgetting the database tables, so sign-in silently falls back to a JWT and nothing is revocable.",
      "Calling getServerSession-style helpers from a Client Component and gating UI on the result.",
    ],
    performance: [
      "JWT sessions cost no database round trip; database sessions add one lookup per request, so cache the user per request rather than per component.",
      "Keep the token small — every request carries it in a cookie, and oversized cookies break at the 4KB header limit.",
      "Avoid provider API calls inside callbacks that run on every request; fetch profile data once at sign-in and store what you need.",
      "Image-optimise avatars from provider URLs or copy them to your own storage; provider CDNs throttle at scale.",
      "Scope the proxy matcher to real app routes; running auth on every static asset request adds latency for nothing.",
    ],
    useCases: [
      "A Next.js app that needs GitHub and Google sign-in on day one.",
      "An internal admin tool where database sessions and a revoke button matter more than statelessness.",
      "A blog or docs site adding magic-link sign-in with almost no user data.",
      "A product migrating from NextAuth v4 that wants one auth() call across RSC, actions, and handlers.",
    ],
    interview: [
      {
        q: "JWT or database sessions with Auth.js?",
        a: "JWT is stateless: no session table, no lookup, but revocation means short lifetimes or a denylist. Database sessions add a read per request and let you revoke instantly, list devices, and change roles immediately. Admin tools and anything with a real revoke requirement usually want the database.",
      },
      {
        q: "Where does the CSRF protection come from?",
        a: "Auth.js issues a CSRF token and requires it on the sign-in POST, and the session cookie is SameSite=Lax. That covers form-based cross-site posts; your own mutations still need same-site cookies plus origin checks or a token.",
      },
      {
        q: "Why does the role live in the session callback instead of being read per request?",
        a: "The session callback shapes what auth() returns, so a single place adds the role to the token and surfaces it. The trade-off is staleness: a role change waits for the next token refresh unless you read the role from the database for sensitive operations.",
      },
      {
        q: "What changed in v5?",
        a: "One NextAuth() call returns handlers, auth, signIn, and signOut; auth() works in Server Components and Route Handlers without a separate getServerSession; and the export is framework-agnostic. Auth.js is now maintained alongside Better Auth, which is where new development is heading.",
      },
    ],
    exercises: [
      "Add GitHub and a Credentials provider, then sign in with each and compare the session shape.",
      "Switch from JWT to database sessions with an adapter and prove revocation works immediately.",
      "Add a role to the token and build an /admin page that redirects members, then try to reach it with a direct fetch.",
      "Break the redirect on purpose by passing //example.com as next= and then fix it with an allowlist.",
      "Mount the same handlers in a SvelteKit or Express app to see which parts are Next-specific.",
    ],
    docs: [
      { label: "Auth.js — Getting started", href: "https://authjs.dev/getting-started" },
      { label: "Auth.js — Protecting resources", href: "https://authjs.dev/getting-started/session-management/protecting" },
      { label: "Auth.js — Migrating to v5", href: "https://authjs.dev/getting-started/migrating-to-v5" },
      { label: "Next.js — proxy.ts", href: "https://nextjs.org/docs/app/api-reference/file-conventions/proxy" },
      { label: "OWASP — Session Management Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html" },
    ],
    related: ["better-auth", "supabase-auth", "auth-ui", "nextjs", "frontend-security"],
    projects: ["auth-interface"],
  },
  {
    slug: "supabase-auth",
    name: "Supabase Auth",
    domain: "auth",
    level: "Intermediate",
    summary:
      "Postgres-native auth with row-level security: email/password, OAuth, magic links, and cookie-based sessions that Next.js can render on the server.",
    what:
      "Supabase Auth is the authentication layer of the Supabase platform. It stores users in the same Postgres database as your data, issues JWTs, and lets you write Row Level Security policies so the database itself enforces who may read or write each row.",
    why:
      "Most auth stops at 'is this person signed in' and leaves 'may they see this row' to application code. Supabase pushes both into Postgres: the request carries a JWT, Postgres reads the claims, and RLS filters rows whether the query came from your server or straight from the browser with the public key.",
    how:
      "The browser signs in through supabase-js, which stores the session and refreshes the access token before it expires. Every request to Postgres goes through PostgREST with that token attached; RLS policies compare auth.uid() and the JWT claims to your columns. For server rendering you use @supabase/ssr, which keeps the session in cookies instead of localStorage: createBrowserClient in the browser, createServerClient per request on the server, and one proxy.ts that refreshes the token and writes the rotated cookies onto both the request and the response so Server Components see the same session.",
    prerequisites: ["javascript", "react", "nextjs", "frontend-security"],
    roadmap: [
      "Create the project, install @supabase/supabase-js and @supabase/ssr",
      "Configure email/password, then add a Google or GitHub provider",
      "Write the browser and server client helpers with getAll/setAll cookies",
      "Add proxy.ts so tokens refresh and cookies rotate on every request",
      "Enable RLS on every table and write policies using auth.uid()",
      "Read the verified user in Server Components with getClaims()",
      "Add magic links, then MFA or SSO for the same session model",
    ],
    concepts: [
      "Auth and data in one Postgres database",
      "Access token (JWT) plus refresh token",
      "Row Level Security and auth.uid()",
      "Cookie storage for SSR vs localStorage for SPA",
      "createBrowserClient vs createServerClient",
      "getAll/setAll cookie adapter",
      "getClaims() (signature verified) vs getSession() (unverified) vs getUser() (network call)",
      "Refresh token rotation and reuse detection",
      "Public publishable key vs service role key",
    ],
    examples: [
      {
        title: "Sign-in, session, and an RLS-shaped list",
        language: "html",
        code: `<div id="app" style="font-family:system-ui;max-width:400px"></div>

<script>
  // Mirrors createBrowserClient + onAuthStateChange: one session, one subscriber list.
  let session = null;
  const subscribers = new Set();
  const emit = () => subscribers.forEach((fn) => fn());

  const notes = [
    { id: 1, body: "Deploy notes", owner: "ada@example.com" },
    { id: 2, body: "Q4 budget", owner: "grace@example.com" },
  ];

  async function signInWithPassword(email, password) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (!email.includes("@") || password.length < 8) {
      throw new Error("Invalid login credentials");
    }
    session = { user: { email }, accessToken: "jwt." + Date.now(), expiresAt: Date.now() + 3600e3 };
    emit();
  }

  async function signOut() { session = null; emit(); }

  function render() {
    const app = document.getElementById('app');
    if (session) {
      // RLS would filter this server-side; the client filter only mirrors it.
      const visible = notes.filter((note) => note.owner === session.user.email);
      app.innerHTML = \`<div style="display:flex;justify-content:space-between;align-items:center">
          <span>Signed in: <strong>\${session.user.email}</strong></span>
          <button id="out">Sign out</button>
        </div>
        <p style="font-size:13px;color:#64748b">Rows visible to you: \${visible.length} of \${notes.length}</p>
        <ul>\${visible.map((note) => \`<li>\${note.body}</li>\`).join("")}</ul>\`;
      document.getElementById('out').onclick = signOut;
      return;
    }
    app.innerHTML = \`<form style="display:grid;gap:10px">
        <h1 style="font-size:18px;margin:0">Sign in</h1>
        <input name="email" type="email" autocomplete="username" required placeholder="you@example.com" />
        <input name="password" type="password" autocomplete="current-password" required placeholder="Password (8+)" />
        <p id="err" role="alert" style="color:#b91c1c;margin:0;min-height:1.2em"></p>
        <button>Sign in</button>
      </form>\`;
    const form = app.querySelector('form');
    form.onsubmit = async (event) => {
      event.preventDefault();
      try {
        await signInWithPassword(form.email.value, form.password.value);
      } catch (error) {
        document.getElementById('err').textContent = error.message;
      }
    };
  }

  subscribers.add(render);
  render();
</script>`,
        explanation: [
          "The real client is supabase.auth.signInWithPassword({ email, password }), and onAuthStateChange drives the re-render this demo fakes.",
          "The visible-rows filter stands in for an RLS policy such as auth.uid() = owner_id — in production the database refuses the rows, so the count is not a UI convenience.",
          "Failures surface as one 'Invalid login credentials' message; Supabase returns the same error for unknown users and bad passwords on purpose.",
          "The access token is short-lived and refreshed in the background; on the server, @supabase/ssr rotates the cookie instead of exposing the token to script.",
        ],
      },
      {
        title: "Browser and server clients with the cookie adapter",
        language: "ts",
        code: `// lib/supabase/client.ts
import { createBrowserClient } from "@supabase/ssr";

export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );

// lib/supabase/server.ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createServerSupabase() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Components cannot write cookies; proxy.ts handles it.
          }
        },
      },
    },
  );
}`,
        explanation: [
          "Not runnable here: both clients make network calls and depend on Next's request-scoped cookies() store.",
          "The browser client is a singleton — createBrowserClient dedupes, so calling it per component is cheap.",
          "On the server a new client is created per request because the cookies differ per request; the cost is just configuring fetch.",
          "setAll throws inside a Server Component by design; the try/catch keeps the page rendering while proxy.ts writes the rotated cookies on the response.",
          "The publishable (anon) key is safe in the browser only because RLS is enabled — with RLS off it is a full data leak.",
        ],
      },
      {
        title: "proxy.ts: refresh the token, rotate the cookie",
        language: "ts",
        code: `// proxy.ts — Next.js 16. On 15.x this file was middleware.ts and the export was middleware().
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          // Hand the refreshed token to Server Components…
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          // …and to the browser, so the next request starts from the new token.
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Verifies the JWT signature and refreshes it when close to expiry.
  await supabase.auth.getClaims();

  return response; // must be the response setAll last built
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg)).*)"],
};`,
        explanation: [
          "Server Components cannot write cookies, so without this file the refreshed token never reaches the browser and users are signed out at random.",
          "Writing the cookies onto the request is what makes the same request's Server Components see the new session.",
          "Returning an earlier response object discards the rotated cookie — the single most common bug in this integration.",
          "getClaims verifies the JWT signature (locally against cached JWKS on asymmetric keys) instead of trusting the cookie's contents; getSession would only decode it.",
          "The matcher skips static assets so auth work does not run on every image request.",
        ],
      },
      {
        title: "Verified identity in a Server Component",
        language: "tsx",
        code: `import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function InvoicesPage() {
  const supabase = await createServerSupabase();

  // Signature verified, not merely decoded. Never use getSession() here.
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/sign-in?next=/invoices");

  const userId = data.claims.sub as string;

  // RLS does the filtering; this filter is belt-and-braces.
  const { data: invoices } = await supabase
    .from("invoices")
    .select("id, total, status")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false });

  return (
    <main>
      <h1>Invoices</h1>
      <ul>{invoices?.map((row) => <li key={row.id}>{row.id} — {row.total}</li>)}</ul>
    </main>
  );
}`,
        explanation: [
          "Not runnable here: it queries a real Supabase project and reads request cookies.",
          "getClaims() returns verified claims, so claims.sub is trustworthy; a cookie edited by hand fails the signature check.",
          "The page still filters by owner_id so a misconfigured policy never becomes a full-table read.",
          "Because the query runs with the user's JWT, Postgres applies the invoice policy to this exact request — the same policy protects a direct client call.",
        ],
      },
    ],
    advanced: [
      "RLS is the real authorisation layer: write policies per operation (select, insert, update, delete), keep them in migrations, and test them with a second user's token instead of trusting the UI.",
      "The service role key bypasses RLS entirely — use it only in server code that has already authorised the caller, never as a shortcut for a missing policy.",
      "JWT claims can carry app metadata (plan, org id, role) so policies can branch on them; changing them requires a token refresh, so keep slow-changing facts there.",
      "Refresh token reuse detection: if two clients refresh the same token outside the grace window, Supabase revokes the session. That is why refreshing in both the proxy and a Server Component logs users out.",
      "Storage policies are separate from table policies; a private bucket plus a signed URL is often safer than a public bucket with guessable paths.",
      "MFA (TOTP) and SSO sit on the same session: check the authenticator assurance level in the claims before allowing sensitive actions.",
    ],
    bestPractices: [
      "Always verify with getClaims (or getUser) on the server; never make an access decision from getSession's unverified payload.",
      "Enable RLS on every table in the exposed schema before shipping, including join tables.",
      "Keep the service role key out of any NEXT_PUBLIC_ variable and any client bundle.",
      "Apply the cache headers Supabase returns from setAll so a CDN never serves one user's session to another.",
      "Use exact redirect URLs in the auth settings and validate next= before navigating.",
      "Keep one proxy.ts and return the response object it builds, or sessions silently expire.",
    ],
    mistakes: [
      "Leaving RLS off and relying on the UI to hide rows — the publishable key is public and the API is directly callable.",
      "Using getSession() in a Server Component to decide what to render, which trusts a cookie anyone can forge.",
      "Refreshing the token in both proxy.ts and a page, triggering reuse detection and random sign-outs.",
      "Forgetting the matcher exclusions, so auth runs on every static asset and slows the site.",
      "Storing the session in localStorage in an SSR app, where the server never sees it and the first paint is signed out.",
      "Creating the server client once at module scope, so every user shares the first request's cookies.",
    ],
    performance: [
      "Keep the work per request small: one getClaims call, memoised in a request-scoped helper rather than repeated per component.",
      "Use the publishable key with RLS so reads go straight from the browser to Postgres, skipping your server as a proxy.",
      "Select only the columns you render; overfetching is the usual reason a Supabase page feels slow on mobile networks.",
      "On asymmetric keys getClaims verifies locally against a cached JWKS, so verification does not add a network hop.",
      "Avoid ISR or shared caches on authenticated routes unless the response is user-agnostic; a cached Set-Cookie is a session leak.",
    ],
    useCases: [
      "A Next.js SaaS where every table needs per-user isolation without writing authorisation code per query.",
      "An internal tool that wants email/password plus Google without maintaining its own users table.",
      "A product adding magic-link sign-in and later MFA on the same session model.",
      "A file-heavy app combining private storage buckets with table policies for sharing.",
    ],
    interview: [
      {
        q: "What does RLS actually protect that application code does not?",
        a: "It moves the check into Postgres, so every path — your Server Component, a browser query with the public key, a direct REST call — is filtered by the same policy. Application checks only cover the code paths you remembered to guard.",
      },
      {
        q: "Why does @supabase/ssr need a proxy at all?",
        a: "Server Components can read cookies but cannot write them, and the access token is short-lived. The proxy refreshes it, then writes the new cookie onto both the request (so this render sees it) and the response (so the browser stores it).",
      },
      {
        q: "getClaims vs getUser vs getSession — when do you use each?",
        a: "getClaims verifies the JWT and returns claims: use it to protect pages and data. getUser makes a network call for a fresh user record: use it when the record matters more than latency. getSession just reads stored tokens: use it to forward a token, never to authorise.",
      },
      {
        q: "Why is the publishable key safe to ship to the browser?",
        a: "Because it grants only the access your RLS policies allow. It is not a secret; the service role key is, since it bypasses RLS entirely.",
      },
    ],
    exercises: [
      "Create a notes table, enable RLS, and prove a second account cannot read the first account's rows through the API.",
      "Add a Google provider and trace the redirect URL and callback in the browser network panel.",
      "Delete proxy.ts and observe users getting signed out after the access token expires.",
      "Replace getSession with getClaims in a guard and forge a cookie to confirm the guard now rejects it.",
      "Add a private storage bucket with an owner-only policy and fetch a signed URL from a Server Component.",
    ],
    docs: [
      { label: "Supabase — Server-Side Auth for Next.js", href: "https://supabase.com/docs/guides/auth/server-side/nextjs" },
      { label: "Supabase — Auth overview", href: "https://supabase.com/docs/guides/auth" },
      { label: "Supabase — Row Level Security", href: "https://supabase.com/docs/guides/database/postgres/row-level-security" },
      { label: "Supabase — Sessions and refresh tokens", href: "https://supabase.com/docs/guides/auth/sessions" },
      { label: "Next.js — proxy.ts", href: "https://nextjs.org/docs/app/api-reference/file-conventions/proxy" },
    ],
    related: ["better-auth", "authjs", "auth-ui", "nextjs", "frontend-security"],
    projects: ["auth-interface"],
  },
  {
    slug: "firebase-auth",
    name: "Firebase Authentication",
    domain: "auth",
    level: "Intermediate",
    summary:
      "Google's managed identity service: client SDK sign-in, short-lived ID tokens, custom claims, and the Admin SDK for server verification.",
    what:
      "Firebase Authentication is a managed identity service covering email/password, phone, anonymous, and federated providers such as Google, Apple, and SAML. It issues an ID token (a JWT) that your app sends to your backend, and Firebase Admin can verify that token and mint session cookies.",
    why:
      "It removes the credential store, the OAuth plumbing, and the email delivery from your plate, and it already works across web, iOS, and Android. The catch is architectural: Firebase is client-first and token-based, so a Next.js app must explicitly convert client tokens into something the server can trust.",
    how:
      "The browser SDK (getAuth) signs the user in and keeps the session in IndexedDB; onIdTokenChanged fires on sign-in, sign-out, and hourly refreshes. Every call to your API must carry a fresh ID token — getIdToken() returns a cached one until it nears expiry, then refreshes. On the server, the Admin SDK's verifyIdToken() checks signature, issuer, audience, and expiry, and returns decoded claims including any custom claims you set with setCustomUserClaims. For SSR you either verify the token per request or exchange it once for an HttpOnly session cookie with createSessionCookie and verify that cookie thereafter.",
    prerequisites: ["javascript", "react", "nextjs", "frontend-security"],
    roadmap: [
      "Create the project and enable email/password plus one federated provider",
      "Initialise the client SDK once and read the user with onAuthStateChanged",
      "Sign in, sign out, and handle the verification email",
      "Send the ID token to your API and verify it with the Admin SDK",
      "Choose between per-request verification and a session cookie exchange",
      "Add custom claims for roles and force a token refresh after changing them",
      "Lock down rules, authorised domains, and API keys before launch",
    ],
    concepts: [
      "Client SDK vs Admin SDK (browser vs server-only)",
      "ID token as a short-lived JWT (~1 hour)",
      "Refresh tokens and onIdTokenChanged",
      "Custom claims for roles and tenancy",
      "Session cookies for SSR",
      "Authorised domains and API key restrictions",
      "Security rules for Firestore and Storage",
      "Firebase is not your database authorisation layer for a custom backend",
    ],
    examples: [
      {
        title: "Sign-in with a token that expires",
        language: "html",
        code: `<div id="app" style="font-family:system-ui;max-width:400px"></div>

<script>
  // Mirrors getAuth + onIdTokenChanged: a user and a token with an expiry.
  let state = { user: null, token: null, expiresAt: 0, claims: {} };
  const subscribers = new Set();
  const emit = () => subscribers.forEach((fn) => fn());

  async function signIn(email, password) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (!email.includes("@") || password.length < 6) {
      throw new Error("auth/invalid-credential");
    }
    state = {
      user: { uid: "u_123", email },
      token: "eyJhbGciOi.…." + Date.now(),
      expiresAt: Date.now() + 3600e3,
      claims: { role: "member" },
    };
    emit();
  }

  async function getIdToken(forceRefresh = false) {
    if (!state.user) return null;
    if (forceRefresh || Date.now() > state.expiresAt - 60e3) {
      state.token = "eyJhbGciOi.…." + Date.now();   // the SDK refreshes transparently
      state.expiresAt = Date.now() + 3600e3;
      emit();
    }
    return state.token;
  }

  function render() {
    const app = document.getElementById("app");
    if (!state.user) {
      app.innerHTML = \`<form style="display:grid;gap:10px">
          <h1 style="font-size:18px;margin:0">Sign in</h1>
          <input name="email" type="email" autocomplete="username" required placeholder="you@example.com" />
          <input name="password" type="password" autocomplete="current-password" required placeholder="Password" />
          <p id="err" role="alert" style="color:#b91c1c;margin:0;min-height:1.2em"></p>
          <button>Sign in</button>
        </form>\`;
      app.querySelector("form").onsubmit = async (event) => {
        event.preventDefault();
        try {
          await signIn(event.target.email.value, event.target.password.value);
        } catch (error) {
          document.getElementById("err").textContent = "Invalid email or password.";
        }
      };
      return;
    }
    const mins = Math.max(0, Math.round((state.expiresAt - Date.now()) / 60000));
    app.innerHTML = \`<p style="margin:0 0 6px">Signed in as <strong>\${state.user.email}</strong></p>
      <p style="font-size:13px;color:#64748b;margin:0 0 10px">
        ID token expires in ~\${mins} min · role: \${state.claims.role}
      </p>
      <button id="send">Send request with token</button>
      <pre id="out" style="font-size:12px;background:#f1f5f9;padding:8px;border-radius:6px"></pre>
      <button id="out2" style="margin-top:8px">Sign out</button>\`;
    document.getElementById("send").onclick = async () => {
      const token = await getIdToken();
      document.getElementById("out").textContent =
        "Authorization: Bearer " + String(token).slice(0, 18) + "…";
    };
    document.getElementById("out2").onclick = () => {
      state = { user: null, token: null, expiresAt: 0, claims: {} };
      emit();
    };
  }

  subscribers.add(render);
  setInterval(render, 30000);
  render();
</script>`,
        explanation: [
          "The token is not the session: it expires in about an hour, and the SDK refreshes it in the background while the user stays signed in.",
          "getIdToken() returns the cached token until it is close to expiry, so calling it before every request is cheap.",
          "Because the header is a bearer token, anything that can read JavaScript can steal it — one reason to exchange it for an HttpOnly cookie in SSR apps.",
          "Custom claims are baked into the token, so a role change only takes effect after a forced refresh or the next hourly rotation.",
        ],
      },
      {
        title: "One client SDK instance, one session hook",
        language: "tsx",
        code: `"use client";

import { useEffect, useState } from "react";
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, onIdTokenChanged, signOut, type User } from "firebase/auth";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
};

const app: FirebaseApp = getApps().length ? getApp() : initializeApp(config);
export const auth = getAuth(app);

export function useFirebaseUser() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Fires on sign-in, sign-out, and every token refresh.
    return onIdTokenChanged(auth, (next) => {
      setUser(next);
      setReady(true);
    });
  }, []);

  return { user, ready, signOut: () => signOut(auth) };
}`,
        explanation: [
          "Not runnable here: it talks to Firebase over the network and depends on real project keys.",
          "getApps() guards against double initialisation, which otherwise throws on every hot reload.",
          "onIdTokenChanged is preferred over onAuthStateChanged when you need a fresh token, since it also fires on refresh.",
          "ready distinguishes 'still loading' from 'signed out' — without it the header flashes a sign-in button for every visitor.",
          "The whole module is client-only; Firebase's web SDK does not run in a React Server Component.",
        ],
      },
      {
        title: "Route Handler: verify the token, then mint a session cookie",
        language: "ts",
        code: `// app/api/session/route.ts
import { NextResponse, type NextRequest } from "next/server";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\\\n/g, "\\n"),
    }),
  });
}

export async function POST(request: NextRequest) {
  const { idToken } = await request.json();
  if (typeof idToken !== "string") {
    return NextResponse.json({ error: "missing token" }, { status: 400 });
  }

  try {
    const decoded = await getAuth().verifyIdToken(idToken, true);
    const sessionCookie = await getAuth().createSessionCookie(idToken, {
      expiresIn: 60 * 60 * 24 * 5 * 1000,
    });

    const response = NextResponse.json({ uid: decoded.uid, role: decoded.role ?? "member" });
    response.cookies.set("session", sessionCookie, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 5,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "invalid token" }, { status: 401 });
  }
}`,
        explanation: [
          "Not runnable here: it needs a service account and a real Firebase project.",
          "verifyIdToken checks signature, issuer, audience, and expiry — a token with an edited claim fails.",
          "Passing true as the second argument forces a revocation check against Firebase, which costs a round trip but closes the gap after a password change.",
          "createSessionCookie trades the short-lived ID token for a five-day HttpOnly cookie, which is what makes SSR usable; memcache or the session cookie can be verified on later requests with verifySessionCookie.",
          "The private key from the environment arrives with escaped newlines, so it must be unescaped before cert() accepts it.",
        ],
      },
    ],
    advanced: [
      "Custom claims are the role channel for rules and backends, but they live inside the token: after setCustomUserClaims the client must call getIdToken(true) (or wait for the hourly refresh) before the change is visible.",
      "Session cookies beat bearer tokens for SSR: five-day lifetime, HttpOnly, and revocable, with verifySessionCookie({ checkRevoked: true }) on each request that matters.",
      "Firebase is client-first, so server rendering starts signed out. Read the cookie in a Server Component and hydrate the client provider with that user to avoid a flash of the signed-out header.",
      "Security rules are the authorisation layer for Firestore and Storage — a custom backend needs its own checks, because the Admin SDK bypasses rules entirely.",
      "Multi-tenancy with Identity Platform gives per-tenant user pools and policies; on the free tier you emulate it with a tenantId custom claim enforced in rules.",
      "Emulator Suite for tests: point the SDK at the auth emulator and clear it between test files so token verification exercises the same code path as production.",
    ],
    bestPractices: [
      "Verify every token on the server with the Admin SDK; never decode an ID token just to read the uid.",
      "Keep the service account credentials server-only and rotate the private key if it leaks.",
      "Restrict the browser API key by HTTP referrer and enable only the APIs you use.",
      "Set Firebase authorised domains explicitly; the auth handler will not redirect to a domain you did not register.",
      "Force a token refresh after changing custom claims, or you will spend an hour debugging a role that never arrives.",
      "Use session cookies for SSR and bearer tokens for a separate API, but pick one per surface and stay consistent.",
    ],
    mistakes: [
      "Trusting decoded claims on the client — the browser can read its own token, so any UI check is decoration.",
      "Calling Firebase from a Server Component, where the SDK has no browser storage and the user appears signed out.",
      "Shutting users out for an hour after a role change because nothing forced a token refresh.",
      "Leaving Firestore in test mode, which allows all reads and writes for a month and then locks everything.",
      "Initialising the app inside a component, so every render throws 'Firebase App named [DEFAULT] already exists'.",
      "Shipping the Admin SDK or service account JSON into a client bundle.",
    ],
    performance: [
      "Initialise once at module scope and reuse; repeated initialisation throws and re-fetches config.",
      "The web SDK is a sizeable dependency — import only the auth entry points you use and keep it in the client bundle that needs it.",
      "Session cookies let the server render the signed-in user on the first byte instead of waiting for a client check; verifyIdToken and verifySessionCookie both verify locally against cached keys, and only checkRevoked adds a network call, so reserve it for sensitive mutations.",
      "Cache decoded claims for the life of the token instead of verifying the same token on every component render.",
      "Lazy-load the sign-in dialog chunk so the auth SDK does not block the first paint of a public landing page.",
    ],
    useCases: [
      "A cross-platform product sharing one identity between web, iOS, and Android.",
      "A mobile-first app using phone-number sign-in and anonymous upgrades.",
      "A prototype that needs Google sign-in in an afternoon with no backend.",
      "An app already using Firestore where rules and auth claims model tenancy.",
    ],
    interview: [
      {
        q: "What is the difference between an ID token and a session cookie here?",
        a: "An ID token is a one-hour JWT the client holds and sends as a bearer header. A Firebase session cookie is a five-day HttpOnly cookie created from a fresh ID token, verified server-side with verifySessionCookie. SSR apps prefer the cookie because script cannot read it and the server can render the user on first paint.",
      },
      {
        q: "How does Firebase authorise a request to your own backend?",
        a: "It does not — you do. The client sends its ID token, your server calls verifyIdToken, and then your code decides what that uid or role may do. Firebase only guarantees the token is genuine and unexpired.",
      },
      {
        q: "Why does a role change not take effect immediately?",
        a: "Custom claims are embedded in the token, which is valid for about an hour. The client must call getIdToken(true) to fetch a new token, or the backend can read the authoritative role from your database for sensitive operations.",
      },
      {
        q: "Where should Firebase initialisation live in a Next.js app?",
        a: "In a client-only module that guards against double initialisation, imported by Client Components. The Admin SDK lives in a server-only module used by Route Handlers and Server Actions; mixing them breaks builds and leaks credentials.",
      },
    ],
    exercises: [
      "Enable email/password and Google, then render a header that never flashes the signed-out state on reload.",
      "Send an ID token to a Route Handler, verify it, and return the decoded uid and claims.",
      "Add a role custom claim, force a refresh, and prove the old token fails your role check.",
      "Exchange the ID token for a session cookie and read the user in a Server Component.",
      "Try verifying a token with a modified claim and record the exact error the Admin SDK returns.",
    ],
    docs: [
      { label: "Firebase — Get started with Authentication (web)", href: "https://firebase.google.com/docs/auth/web/start" },
      { label: "Firebase — Verify ID tokens", href: "https://firebase.google.com/docs/auth/admin/verify-id-tokens" },
      { label: "Firebase — Manage session cookies", href: "https://firebase.google.com/docs/auth/admin/manage-sessions" },
      { label: "Firebase — Custom claims", href: "https://firebase.google.com/docs/auth/admin/custom-claims" },
      { label: "Next.js — Authentication guide", href: "https://nextjs.org/docs/app/guides/authentication" },
    ],
    related: ["supabase-auth", "authjs", "auth-ui", "nextjs", "frontend-security"],
    projects: ["auth-interface"],
  },
];
