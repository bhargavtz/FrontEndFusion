import type { Technology } from "./types";

export const authManaged: Technology[] = [
  {
    slug: "clerk",
    name: "Clerk",
    domain: "auth",
    level: "Intermediate",
    summary:
      "Managed authentication with prebuilt React components and a Next.js-native SDK — you keep the UI, Clerk keeps the hashing, sessions, and bots.",
    what:
      "Clerk is a hosted identity service. It owns the user table, password hashing, session issuance, social and enterprise connections, MFA, and organisation membership, and ships React components plus server helpers so you never build a login screen from scratch.",
    why:
      "Authentication is mostly undifferentiated work with a sharp security edge: credential storage, session rotation, bot and credential-stuffing defence, and email deliverability. Teams buy that so they can spend their time on the product, and get organisations, roles, and prebuilt account UI on day one.",
    how:
      "The browser loads ClerkJS from your instance's Frontend API host. ClerkProvider wraps the tree and exposes a session context; SignIn, SignUp, and UserButton are React components from the same package (not iframes), so they inherit your fonts and theme. Sign-in happens on your origin: the form talks to Clerk, which returns a short-lived session token, and a cookie scoped to your domain keeps the session alive. On the server, clerkMiddleware() runs in proxy.ts on Next.js 16 (middleware.ts on 15 and earlier) and verifies that session on every matched request; auth() then reads the same result inside Server Components and Route Handlers. The middleware is the transport, not the policy: Clerk's own guidance is to check authorisation in the code that reads or mutates the data.",
    prerequisites: ["react", "nextjs", "auth-ui", "frontend-security"],
    roadmap: [
      "Wrap the app in ClerkProvider and render the prebuilt SignIn and SignUp components",
      "Add clerkMiddleware() in proxy.ts and confirm the matcher skips static assets",
      "Read auth() in a Server Component and render signed-in vs signed-out states",
      "Enforce authorisation next to the data with auth.protect() and has()",
      "Turn on organisations, roles, and per-organisation permissions",
      "Theme the components, then add MFA, sessions, and webhook-driven user sync",
    ],
    concepts: [
      "ClerkProvider and the client session context",
      "clerkMiddleware() in proxy.ts (Next.js 16) vs middleware.ts (15 and earlier)",
      "auth() and auth.protect() on the server",
      "Session token: short-lived JWT, refreshed silently by ClerkJS",
      "Organisations: orgId, orgRole, orgSlug, and custom permissions",
      "has({ permission }) for role-based checks",
      "Prebuilt components vs fully custom flows via useSignIn and useSignUp",
      "Monthly Retained Users (MRU) as the billing unit",
    ],
    examples: [
      {
        title: "Session-aware header that never blocks the page",
        language: "html",
        code: `<header style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid #e5e7eb;font-family:system-ui">
  <strong>Acme</strong>
  <div id="account" aria-live="polite" style="color:#374151">Checking session…</div>
</header>

<main style="padding:16px;font-family:system-ui;max-width:420px">
  <p id="note" style="color:#4b5563;margin:0 0 12px">Waiting for the client session…</p>
</main>

<script>
  // Stands in for SignedIn / SignedOut, rendered from Clerk's client context.
  let session = undefined; // undefined = loading, null = signed out, object = signed in

  const account = document.getElementById('account');
  const note = document.getElementById('note');

  function render() {
    if (session === undefined) {
      account.innerHTML = '<span style="color:#6b7280">Checking session…</span>';
      return;
    }

    if (session) {
      account.innerHTML = '<span>Hi, ' + session.firstName + '</span> ' +
        '<button type="button" id="out">Sign out</button>';
      note.textContent = 'Signed in as ' + session.userId + '. Server data may load.';
      document.getElementById('out').addEventListener('click', () => {
        session = null;
        render();
      });
      return;
    }

    account.innerHTML = '<button type="button" id="in">Sign in</button>';
    note.textContent = 'Signed out. The header still rendered — no blank screen, no layout shift.';
    document.getElementById('in').addEventListener('click', () => {
      session = { userId: 'user_2abc', firstName: 'Ada' };
      render();
    });
  }

  render();
  setTimeout(() => {
    session = null; // resolved session: no user
    render();
  }, 600);
</script>`,
        explanation: [
          "Three states, not two: loading, signed out, signed in. Rendering only the last two is what produces the flash of a logged-out header on every page load.",
          "The header is persistent chrome, so it renders immediately and fills its slot when the session resolves — the rest of the page is never gated on it.",
          "The signed-in view shows the userId only as a label. Every real decision about what that user may see happens on the server.",
          "aria-live=\"polite\" announces the swap, which otherwise changes silently for screen reader users.",
        ],
      },
      {
        title: "Provider, proxy, and a server-side check that actually enforces",
        language: "tsx",
        code: `// Three files shown together to read as one flow — not runnable here.
// app/layout.tsx
import { ClerkProvider } from "@clerk/nextjs";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>
          <header style={{ display: "flex", gap: 12, padding: 12 }}>
            <SignedOut>
              <SignInButton mode="modal" />
            </SignedOut>
            <SignedIn>
              <UserButton />
            </SignedIn>
          </header>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}

// proxy.ts — Next.js 16 name; on 15 and earlier the file is middleware.ts
import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|woff2?|ico)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};

// app/api/invoices/route.ts — the real boundary
import { auth } from "@clerk/nextjs/server";

export async function POST() {
  const { userId, orgId, has } = await auth();
  if (!userId) return new Response("Unauthorized", { status: 401 });
  if (!has({ permission: "org:billing:manage" })) {
    return new Response("Forbidden", { status: 403 });
  }
  return Response.json({ ok: true, orgId });
}`,
        explanation: [
          "ClerkProvider must wrap the tree once; SignedIn and SignedOut are client components that read the session context and render either branch.",
          "On Next.js 16 the file is proxy.ts and Server Middleware is called Proxy. The code is identical to middleware.ts; only the filename changed.",
          "The matcher must always include /__clerk/(.*) — Clerk's handshake and Frontend API proxy requests live under that path.",
          "auth() runs on the server and returns the verified session. has() reads the permission claim, so a hidden button is never the only protection.",
          "Organisation scoping is part of the check: a user can be a legitimate member and still lack the permission for this resource.",
        ],
      },
      {
        title: "Requiring a session in a Server Component",
        language: "tsx",
        code: `// app/dashboard/page.tsx — not runnable here
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const { userId, orgSlug, redirectToSignIn } = await auth();

  if (!userId) {
    // Option A: let Clerk build the sign-in URL, including the return path.
    redirectToSignIn({ returnBackUrl: "/dashboard" });
  }

  return <h1>Signed in as {userId}</h1>;
}

// Equivalent one-liner when you only need the gate:
export async function GET() {
  const { userId } = await auth.protect(); // throws 404 for signed-out users
  return Response.json({ userId });
}`,
        explanation: [
          "redirectToSignIn() comes from the same auth() result, so the return URL is generated by Clerk rather than hand-built — no open-redirect string concatenation.",
          "auth.protect() is the terse form: it throws instead of returning, which renders the not-found boundary for unauthenticated users.",
          "Reading the organisation slug from the session is convenience, not permission — a request with another org's slug must still fail an authorisation check.",
        ],
      },
    ],
    advanced: [
      "Resource-based authorisation: keep every check next to the query it guards. createRouteMatcher() is deprecated in favour of checks inside the Server Component, Server Action, or Route Handler that touches the data.",
      "Organisation sync: organizationSyncOptions in clerkMiddleware() activates the organisation named in the URL, but only for document navigations — set the active organisation explicitly before a WebSocket or a background fetch.",
      "Webhooks with svix signature verification keep your own database in step with user.updated and organizationMembership.* events; never trust a client call to do that sync.",
      "Satellite domains for marketing-plus-app splits, and the Frontend API proxy (frontendApiProxy) when a corporate network blocks Clerk's host.",
      "Custom flows with useSignIn and useSignUp keep Clerk's backend but drop the prebuilt UI; the session token still arrives as a cookie, so the server code does not change.",
    ],
    bestPractices: [
      "Authorise where the data is read or written; treat proxy.ts as routing, not as the security boundary.",
      "Load the publishable key from the environment and never ship the secret key to the client bundle.",
      "Use has({ permission }) with organisation permissions instead of comparing role strings in components.",
      "Verify webhook signatures before writing to your database, and make the handler idempotent.",
      "Give the matcher an explicit exclusion list for static assets so every image request does not pay for a session lookup.",
      "Theme the prebuilt components rather than forking them; the fork drifts and loses security fixes.",
    ],
    mistakes: [
      "Protecting routes only inside proxy.ts, leaving Server Actions callable by anyone who knows the action id.",
      "Assuming the client session object is proof of identity — anyone can change what a client component believes.",
      "Forgetting /__clerk/(.*) in the matcher, which breaks sign-in on production domains behind a proxy.",
      "Reading orgRole from the URL or a form field instead of the session.",
      "Logging the full session token or exporting user objects straight into client props.",
      "Planning around the free tier without knowing that MRU counts only users who return a day after sign-up.",
    ],
    performance: [
      "Scope the middleware matcher tightly; running Clerk verification on every _next/static request adds latency to assets for no benefit.",
      "Read auth() in Server Components instead of fetching a session from the client, which removes a blocking request from first paint.",
      "Prefetch nothing that needs a session; let the shell render and stream personalised sections.",
      "Session tokens are short-lived and refreshed by ClerkJS — do not poll a session endpoint in the background.",
      "Self-host the components' fonts and reuse your design tokens; the prebuilt UI inherits your CSS, so it costs no extra font payload.",
    ],
    useCases: [
      "SaaS dashboard that needs sign-in working in an afternoon with Google, GitHub, and email codes.",
      "B2B product where each customer is an organisation with its own roles and invite flow.",
      "Consumer app that wants prebuilt account management, device sessions, and MFA without building them.",
      "Marketing site plus app on separate domains with a shared session via satellite domains.",
    ],
    interview: [
      {
        q: "Where does Clerk actually enforce that a user is signed in?",
        a: "On the server, when auth() or auth.protect() runs in the Server Component, Server Action, or Route Handler that touches the data. Proxy verifies and refreshes the session on the way in, but a Server Action can be invoked without visiting its page, so the check has to sit next to the resource.",
      },
      {
        q: "What changed about middleware in Next.js 16, and how does it affect Clerk?",
        a: "Server Middleware is now called Proxy: the file is proxy.ts and it exports a proxy function. Clerk's integration is otherwise unchanged — clerkMiddleware() is still the entry point, you just move it from middleware.ts to proxy.ts on 16 and later.",
      },
      {
        q: "Why is the /__clerk/(.*) matcher entry required?",
        a: "Clerk's handshake, token refresh, and optional Frontend API proxying all route through that path. If the matcher excludes it, the browser cannot complete the handshake and users appear signed out on some domains.",
      },
      {
        q: "Clerk bills on MRU rather than MAU. What does that mean for a viral launch?",
        a: "A user counts only if they come back at least a day after signing up, so a spike of one-time signups does not hit the bill. Returning users above the 50,000 free allowance on the Hobby plan require an upgrade, with a one-month grace period.",
      },
    ],
    exercises: [
      "Add an organisation switcher that writes the active orgId to the session and re-reads it in a Server Component.",
      "Write a webhook handler that verifies the svix signature and upserts the user, with a test for the duplicate-delivery case.",
      "Replace one prebuilt screen with a custom useSignIn flow and confirm the server code is unchanged.",
      "Add a permission-gated Server Action and prove it returns 403 when called directly with a valid but under-privileged session.",
    ],
    docs: [
      { label: "Clerk — Next.js quickstart", href: "https://clerk.com/docs/quickstarts/nextjs" },
      { label: "Clerk — clerkMiddleware() reference", href: "https://clerk.com/docs/references/nextjs/clerk-middleware" },
      { label: "Clerk — auth() reference", href: "https://clerk.com/docs/references/nextjs/auth" },
      { label: "Clerk — Organisations overview", href: "https://clerk.com/docs/guides/organizations/overview" },
      { label: "Clerk — Pricing (MRU, SSO, Directory Sync)", href: "https://clerk.com/pricing" },
      { label: "Next.js — Proxy file convention", href: "https://nextjs.org/docs/app/api-reference/file-conventions/proxy" },
      { label: "OWASP — Session Management Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html" },
    ],
    related: ["auth-ui", "nextjs", "react", "frontend-security", "auth0", "workos", "production-frontend"],
    projects: ["auth-interface"],
    featured: true,
  },
  {
    slug: "auth0",
    name: "Auth0",
    domain: "auth",
    level: "Intermediate",
    summary:
      "Enterprise identity platform behind a standard OIDC flow: one tenant, many connection types, and an SDK that turns the redirect into a Next.js session.",
    what:
      "Auth0 is a hosted authorization server. Your app registers as an OIDC client, and Auth0 handles the login screen, the identity providers behind it, token issuance, and the policies in between.",
    why:
      "The value is breadth and federation. One integration gives you a password database, social logins, passkeys, and enterprise SAML or OIDC connections to customers' own identity providers, plus token-based authorisation for APIs — without standing up an identity team.",
    how:
      "Your Next.js app is registered in Auth0 as a Regular Web Application. Visiting /auth/login sends the browser to the tenant's /authorize endpoint with client_id, a registered redirect_uri, scope, an opaque state value, a nonce, and a PKCE challenge. Auth0 authenticates the user against whichever connection the tenant routes to, then redirects back to /auth/callback with a code. The SDK verifies state and nonce, exchanges the code for an ID token, access token, and refresh token, and seals the session into an encrypted, HttpOnly cookie. Every later request passes through proxy.ts on Next.js 16, where auth0.middleware() decrypts and rolls that cookie; auth0.getSession() then serves Server Components and Route Handlers, and getAccessToken() mints API tokens on the server so the browser never holds one.",
    prerequisites: ["nextjs", "auth-ui", "frontend-security", "react"],
    roadmap: [
      "Create the tenant and register a Regular Web Application with callback and logout URLs",
      "Install @auth0/nextjs-auth0 v4 and configure domain, client id, secret, and APP_BASE_URL",
      "Add proxy.ts (Next.js 16) so /auth/login, /auth/callback, and /auth/logout are mounted",
      "Read auth0.getSession() in a Server Component and gate a protected route",
      "Add social and enterprise connections, then organisations for B2B tenants",
      "Authorise with roles and permissions in the access token, then add MFA and step-up",
    ],
    concepts: [
      "OIDC authorization code flow with PKCE",
      "state and nonce: CSRF and token-replay defence",
      "Transaction cookie vs session cookie",
      "ID token vs access token vs refresh token",
      "Allowed Callback URLs as an allowlist for redirects",
      "Organisations and per-organisation connections",
      "RBAC: roles, permissions, and scopes in the access token",
      "Actions and Forms for customising the pipeline",
      "Rolling sessions and silent refresh",
    ],
    examples: [
      {
        title: "The redirect handshake, with the session landing back in the header",
        language: "html",
        code: `<header style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid #e5e7eb;font-family:system-ui">
  <strong>Acme</strong>
  <div id="account" aria-live="polite" style="color:#374151">Signed out</div>
</header>

<main style="padding:16px;font-family:system-ui;max-width:460px">
  <p id="note" style="color:#4b5563;margin:0 0 12px">Nothing is stored in this page — the session is a cookie the server set.</p>
  <ol id="log" style="font:12px/1.6 ui-monospace,monospace;color:#111827;padding-left:18px"></ol>
</main>

<script>
  const account = document.getElementById('account');
  const log = document.getElementById('log');

  function step(text) {
    const item = document.createElement('li');
    item.textContent = text;
    log.append(item);
  }

  function render(session) {
    if (!session) {
      account.innerHTML = '<button type="button" id="login">Log in</button>';
      document.getElementById('login').addEventListener('click', startLogin);
      return;
    }
    account.innerHTML = '<span>' + session.email + '</span> ' +
      '<button type="button" id="logout">Log out</button>';
    document.getElementById('logout').addEventListener('click', () => {
      log.replaceChildren();
      step('GET /auth/logout -> clears the session cookie, then redirects');
      render(null);
    });
  }
  function startLogin() {
    log.replaceChildren();
    step('GET /auth/login -> 302 to https://tenant.auth0.com/authorize');
    step('...state=opaque&nonce=opaque&code_challenge=...&redirect_uri=/auth/callback');
    account.textContent = 'Redirecting to the tenant…';
    setTimeout(() => {
      // Coming back from the provider: the server, not this script,
      // validates state and exchanges the code.
      step('GET /auth/callback?code=...&state=... -> state matches, code exchanged');
      step('Set-Cookie: session=<encrypted JWT>; HttpOnly; Secure; SameSite=Lax');
      render({ email: 'ada@example.com', org: 'org_acme' });
    }, 900);
  }
  render(null);
</script>`,
        explanation: [
          "The page never sees a token. state, nonce, and the PKCE verifier live in a short-lived transaction cookie, and the resulting session is an encrypted cookie the browser cannot read.",
          "The log makes the real order visible: the browser leaves your origin entirely, and only the callback returns to it.",
          "state comes back from Auth0 and must equal the value stored before the redirect. That comparison is what stops an attacker from planting their own code in your callback.",
          "The user lands back on the original page because returnTo is validated server-side, not because the browser remembered where it was.",
        ],
      },
      {
        title: "Auth0Client in proxy.ts on Next.js 16",
        language: "ts",
        code: `// Two modules plus env, shown together — not runnable here.
// lib/auth0.ts
import { Auth0Client } from "@auth0/nextjs-auth0/server";

export const auth0 = new Auth0Client({
  // domain, clientId, clientSecret, and secret come from env by default.
  // Set appBaseUrl explicitly in production; omit it to infer the host.
  appBaseUrl: process.env.APP_BASE_URL,
  authorizationParameters: {
    scope: "openid profile email offline_access",
    audience: process.env.AUTH0_AUDIENCE,
  },
});

// proxy.ts — Next.js 16. On 15 this file was middleware.ts
import { auth0 } from "./lib/auth0";

export async function proxy(request: Request) {
  // Note the standard Request type: proxy handlers are not NextRequest-only.
  return await auth0.middleware(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};

// .env.local
// AUTH0_DOMAIN=tenant.eu.auth0.com   AUTH0_CLIENT_ID=...   AUTH0_CLIENT_SECRET=...
// AUTH0_SECRET=<openssl rand -hex 32>   APP_BASE_URL=http://localhost:3000`,
        explanation: [
          "Next.js 16 renamed Server Middleware to Proxy and the file to proxy.ts; the Auth0 SDK documents both names, with middleware.ts deprecated for the Node runtime.",
          "The proxy takes a standard Request in the 16 shape, not NextRequest — a copy-paste from a v3 or Next 15 example is the usual type error here.",
          "The matcher is deliberately broad. Rolling sessions need the SDK to see ordinary page requests, so narrowing it to /auth/* silently breaks session refresh.",
          "AUTH0_SECRET encrypts both the session and the transaction cookie; rotating it signs everyone out. It is not the client secret.",
          "Routes are mounted for you: /auth/login, /auth/callback, /auth/logout, /auth/profile, /auth/access-token.",
        ],
      },
      {
        title: "Session, organisation, and a token that stays on the server",
        language: "tsx",
        code: `// Two files — not runnable here.
// app/dashboard/page.tsx
import { auth0 } from "@/lib/auth0";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth0.getSession();

  if (!session) redirect("/auth/login?returnTo=/dashboard");

  const { user, org_id } = session;
  return (
    <main>
      <h1>Welcome, {user.name}</h1>
      <p>Organisation: {org_id ?? "personal"}</p>
    </main>
  );
}

// app/api/reports/route.ts — call your API from the server
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth0.getSession();
  if (!session) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const { token } = await auth0.getAccessToken();
  const upstream = await fetch(process.env.API_URL + "/reports", {
    headers: { Authorization: "Bearer " + token },
  });

  return NextResponse.json(await upstream.json(), {
    status: upstream.status,
  });
}`,
        explanation: [
          "getSession() decrypts the cookie on the server; the session object is trusted only because that verification already happened.",
          "org_id comes from the ID token when the user signed in through an organisation, which is how you scope data per customer tenant.",
          "getAccessToken() refreshes using the refresh token server-side, so the browser never receives a bearer token to leak.",
          "returnTo is resolved by the SDK against the allowed redirect targets; passing an absolute external URL must be rejected, not followed.",
          "A null check is not defensive padding — enterprise connections can cap session lifetime upstream, so a session can end mid-flight.",
        ],
      },
    ],
    advanced: [
      "Pushed Authorization Requests (PAR) and DPoP: bind tokens to a client-held key so a stolen access token cannot be replayed, enabled with useDPoP in the client config.",
      "Organisations plus home realm discovery route a user to their employer's IdP by email domain, so one tenant serves many customers without per-customer deployments.",
      "Custom domains on the tenant keep the login URL first-party, which matters for cookie scope, brand trust, and some enterprise security reviews.",
      "Actions run Node code at login and token issuance — the right place to add custom claims, deny sign-in by risk score, or call a legacy system.",
      "Back-channel logout notifies your app when the upstream IdP ends a session, avoiding a user who is logged out at Okta but still signed in to you.",
      "Database sessions (a custom sessionStore) trade the encrypted-cookie model for server-side revocation, at the cost of a store in the request path.",
    ],
    bestPractices: [
      "Register the exact callback and logout URLs, and never build the redirect_uri from a request header you have not validated.",
      "Keep AUTH0_SECRET out of source control and rotate it deliberately — rotation invalidates live sessions.",
      "Request the narrowest scope you need; ask for offline_access only when you actually refresh tokens.",
      "Authorise on the server from the access token's permissions, not from a client-side role list.",
      "Validate returnTo against a same-origin allowlist on every path, including logout.",
      "Set APP_BASE_URL explicitly in production instead of inferring it from the Host header.",
    ],
    mistakes: [
      "Leaving the SDK matcher too narrow, then wondering why sessions never refresh.",
      "Using Link with prefetch on /auth/login: full prefetch triggers a real login transaction and can produce 431 header-too-large errors.",
      "Treating the ID token as an API credential — it is for identity, the access token is for your API.",
      "Storing the access token in localStorage instead of calling /auth/access-token or a server route when the browser needs it.",
      "Registering a wildcard callback for local development and never tightening it before launch.",
      "Assuming the free tier includes RBAC or MFA — role management and MFA factors start on paid plans.",
    ],
    performance: [
      "The proxy runs on every matched request, so exclude static assets or you add a decrypt-and-roll step to each image.",
      "Read the session in Server Components; a client useUser() call adds a round trip before personalised content can render.",
      "Avoid requesting a fresh access token per component — memoise per request or fetch it once in the route handler that needs it.",
      "Keep the login redirect out of your critical path: render the marketing or signed-out shell immediately and link to /auth/login.",
      "Session cookies grow with claims; put roles in the access token, not the session, to keep every request header small.",
    ],
    useCases: [
      "B2B app where customers demand SAML SSO against Okta, Entra ID, or Ping.",
      "Product that needs social plus enterprise login from one integration and one user table.",
      "Company standardising several apps on a single tenant with shared connections and audit logs.",
      "API-first product that issues scoped tokens to third-party clients.",
    ],
    interview: [
      {
        q: "Walk through what happens between clicking Log in and rendering a dashboard.",
        a: "The browser hits /auth/login; the SDK writes a transaction cookie holding state, nonce, and a PKCE verifier, then redirects to the tenant's /authorize. Auth0 authenticates the user and redirects to /auth/callback with a code. The server verifies state, exchanges the code with the verifier, validates the ID token's nonce and signature, and sets an encrypted session cookie. The dashboard then reads that session server-side.",
      },
      {
        q: "Why does the callback need both state and a PKCE verifier?",
        a: "state binds the response to the browser session that started the flow, defeating login CSRF where an attacker plants their own authorization code. PKCE binds the code to the client that requested it, so an intercepted code is useless without the verifier — essential for public clients that cannot keep a secret.",
      },
      {
        q: "Where should the access token live?",
        a: "On the server. The SDK keeps it inside the encrypted session cookie, so a Server Component or Route Handler can use it, and the browser gets data rather than a bearer token. If the browser genuinely needs one, call /auth/access-token for a short-lived value and keep it in memory.",
      },
      {
        q: "What is the difference between an ID token and an access token here?",
        a: "The ID token is a signed statement about who just authenticated, consumed by your app to build a session. The access token is a credential for calling an API and carries scopes and permissions that the resource server validates.",
      },
      {
        q: "The free plan seems generous — where does it actually stop?",
        a: "At 25,000 MAU with five organisations and one enterprise connection, but with no MFA, no role management, and one day of logs. For most B2B products the second SSO customer or the first MFA requirement forces the upgrade, not the user count.",
      },
    ],
    exercises: [
      "Set up the flow locally and log every redirect, noting exactly where state and the transaction cookie appear.",
      "Add an enterprise SAML connection using a test IdP and sign in end to end.",
      "Put a permission into the access token with an Action, then enforce it in a route handler and prove a lower-privileged token gets 403.",
      "Break the matcher on purpose and observe which session behaviours stop working.",
      "Add a logout path that validates returnTo and rejects an external URL.",
    ],
    docs: [
      { label: "Auth0 — Next.js quickstart", href: "https://auth0.com/docs/quickstart/webapp/nextjs" },
      { label: "Auth0 Next.js SDK (v4) repository and guides", href: "https://github.com/auth0/nextjs-auth0" },
      { label: "Auth0 — Pricing and plan comparison", href: "https://auth0.com/pricing" },
      { label: "Auth0 — Organisations", href: "https://auth0.com/docs/manage-users/organizations" },
      { label: "Auth0 — Role-based access control", href: "https://auth0.com/docs/manage-users/access-control/rbac" },
      { label: "Next.js — Proxy file convention", href: "https://nextjs.org/docs/app/api-reference/file-conventions/proxy" },
      { label: "OAuth 2.0 Security Best Current Practice (RFC 9700)", href: "https://datatracker.ietf.org/doc/html/rfc9700" },
    ],
    related: ["auth-ui", "nextjs", "frontend-security", "clerk", "workos", "production-frontend"],
    projects: ["auth-interface"],
  },
  {
    slug: "workos",
    name: "WorkOS",
    domain: "auth",
    level: "Advanced",
    summary:
      "Enterprise identity done as a product: AuthKit for sign-in, SSO and Directory Sync for customers' IdPs, and an Admin Portal they configure themselves.",
    what:
      "WorkOS sells the enterprise half of authentication. AuthKit is a hosted sign-in flow with a Next.js SDK; around it sit Single Sign-On (SAML and OIDC), Directory Sync (SCIM), an Admin Portal where customers wire up their own identity provider, plus audit logs and fine-grained authorisation.",
    why:
      "Every enterprise deal eventually asks for SSO against Okta or Entra ID, then SCIM provisioning, then an audit trail. Each customer's IdP is different, each security review is long, and the work does not make the product better. WorkOS turns that into a connection you configure, and bills per connection instead of per user.",
    how:
      "AuthKit is still an OIDC authorization code flow, just hosted for you. Your app redirects to AuthKit with a PKCE challenge and state; AuthKit renders sign-in — password, social, passkey, MFA, or a redirect into the customer's IdP — then returns a code to your callback route, handleAuth() exchanges it, and the SDK seals a session into an encrypted cookie whose key is WORKOS_COOKIE_PASSWORD. On Next.js 16 the integration lives in proxy.ts: authkitProxy() handles session refresh and redirects, or authkit() gives you the session and response headers so you can add your own routing. Server code reads withAuth(); client components read useAuth(). Directory Sync runs separately on webhooks, so users provisioned in the customer's directory appear in your app without anyone signing in first.",
    prerequisites: ["nextjs", "auth-ui", "frontend-security", "auth0"],
    roadmap: [
      "Decide the boundary: AuthKit for all sign-in, or SSO only alongside an existing IdP",
      "Install @workos-inc/authkit-nextjs and set the API key, client id, cookie password, and redirect URI",
      "Add AuthKitProvider to the root layout and authkitProxy() to proxy.ts",
      "Create the /callback route with handleAuth() and a /login route that redirects to getSignInUrl()",
      "Gate routes with withAuth({ ensureSignedIn: true }) on the server",
      "Add an enterprise connection and walk a customer through the Admin Portal",
      "Wire Directory Sync webhooks, then roles and audit logs",
    ],
    concepts: [
      "AuthKit as a hosted OIDC authorization server",
      "Single Sign-On: SAML 2.0 and OIDC connections per customer",
      "Directory Sync and SCIM provisioning",
      "Sealed session cookie encrypted with WORKOS_COOKIE_PASSWORD",
      "authkitProxy() vs the composable authkit() in proxy.ts",
      "withAuth, useAuth, getSignInUrl, signOut, handleAuth",
      "Admin Portal: self-serve IdP setup by the customer",
      "Per-connection billing vs per-MAU billing",
      "Home realm discovery by email domain",
    ],
    examples: [
      {
        title: "Routing a user to their employer's identity provider",
        language: "html",
        code: `<form id="sso" style="max-width:340px;font-family:system-ui;display:grid;gap:10px">
  <label for="email">Work email</label>
  <input id="email" name="email" type="email" autocomplete="username"
         placeholder="you@company.com" required
         style="padding:8px;border:1px solid #d1d5db;border-radius:6px" />
  <button type="submit" style="padding:8px 12px">Continue</button>
  <p id="status" role="status" style="margin:0;color:#4b5563;font-size:14px;min-height:1.4em"></p>
</form>

<pre id="trace" style="font:12px/1.6 ui-monospace,monospace;background:#f9fafb;padding:12px;border-radius:8px;max-width:340px;white-space:pre-wrap"></pre>

<script>
  // The directory WorkOS would hold for one tenant.
  const connections = {
    "acme.com": { name: "Acme Corp", protocol: "SAML 2.0", idp: "Okta" },
    "globex.com": { name: "Globex", protocol: "OIDC", idp: "Microsoft Entra ID" },
  };

  const form = document.getElementById('sso');
  const status = document.getElementById('status');
  const trace = document.getElementById('trace');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = form.email.value.trim().toLowerCase();
    const domain = email.split('@')[1] || '';
    const connection = connections[domain];

    if (!connection) {
      status.textContent = 'No SSO connection for that domain — falling back to AuthKit sign-in.';
      trace.textContent = 'GET /authorize?connection=undefined&login_hint=' + email +
        '\\n# AuthKit shows its own password / social / passkey screen';
      return;
    }

    status.textContent = 'Taking you to ' + connection.name + ' via ' + connection.idp + '…';
    trace.textContent =
      'GET https://api.workos.com/sso/authorize?connection=' + domain +
      '&redirect_uri=/callback&state=opaque&code_challenge=...\\n' +
      '# ' + connection.protocol + ' assertion validated by WorkOS\\n' +
      'GET /callback?code=...&state=opaque  ->  Set-Cookie: sealed session';
  });
</script>`,
        explanation: [
          "This is home realm discovery: the email domain decides which identity provider authenticates the user, before any password is typed.",
          "A domain with no connection falls back to hosted AuthKit sign-in rather than an error, so a self-serve user is never blocked by an enterprise feature.",
          "The trace shows the two hops that matter — a redirect into the customer's IdP, then a code returned to your callback. Your app never sees the SAML assertion.",
          "state and the PKCE challenge still apply; hosting the login screen does not remove the need to bind the response to the request that started it.",
        ],
      },
      {
        title: "proxy.ts, callback, and the login entry point",
        language: "ts",
        code: `// Three files shown together — not runnable here.
// proxy.ts — Next.js 16 (middleware.ts before 16)
import { authkitProxy } from "@workos-inc/authkit-nextjs";

// Complete solution: handles session refresh and redirects for you.
export default authkitProxy();

export const config = { matcher: ["/", "/dashboard/:path*", "/account/:path*"] };

// Prefer the composable form when the proxy also does routing work:
//
// import { authkit } from "@workos-inc/authkit-nextjs";
// import { NextResponse } from "next/server";
//
// export default async function proxy(request: Request) {
//   const { session, headers, authorizationUrl } = await authkit(request);
//   if (!session.user) {
//     const res = NextResponse.redirect(authorizationUrl);
//     headers.forEach((value, key) => res.headers.append(key, value));
//     return res;
//   }
//   const res = NextResponse.next({ request: { headers: new Headers(request.headers) } });
//   headers.forEach((value, key) => res.headers.append(key, value));
//   return res;
// };

// app/callback/route.ts
import { handleAuth } from "@workos-inc/authkit-nextjs";

export const GET = handleAuth();
// handleAuth({ returnPathname: "/dashboard" }) to change the landing page

// app/login/route.ts — also serves as the Initiate login URI
import { getSignInUrl } from "@workos-inc/authkit-nextjs";
import { redirect } from "next/navigation";

export async function GET() {
  redirect(await getSignInUrl());
}`,
        explanation: [
          "authkitProxy() is the whole-session solution: it refreshes the sealed cookie and redirects unauthenticated users, so proxy.ts stays four lines.",
          "The composable authkit() returns headers you must copy onto your own response, including Set-Cookie. Dropping them logs the user out on every navigation.",
          "handleAuth() is the callback: it verifies state, exchanges the code, and writes the sealed session cookie. The route path must match the redirect URI registered in the dashboard.",
          "The Initiate login URI matters for emailed invitation and password-reset links, which arrive without a session and otherwise dead-end.",
          "On Next.js 16 these hooks live in proxy.ts; before 16 the same code went in middleware.ts.",
        ],
      },
      {
        title: "Server-side gate, sign-out, and a self-serve IdP link",
        language: "tsx",
        code: `// Two files — not runnable here.
// app/account/page.tsx
import { withAuth, signOut } from "@workos-inc/authkit-nextjs";

export default async function AccountPage() {
  // Redirects to AuthKit when there is no session.
  const { user, organizationId, role } = await withAuth({ ensureSignedIn: true });

  async function endSession() {
    "use server";
    await signOut({ returnTo: "/" });
  }

  return (
    <main>
      <h1>{user.firstName ?? user.email}</h1>
      <p>Organisation {organizationId} — role {role ?? "member"}</p>
      <form action={endSession}>
        <button type="submit">Sign out</button>
      </form>
    </main>
  );
}

// lib/portal.ts — hand the customer their own SSO setup page
import { WorkOS } from "@workos-inc/node";

const workos = new WorkOS(process.env.WORKOS_API_KEY);

export async function createSsoPortalLink(organizationId: string) {
  const { link } = await workos.portal.generateLink({
    organization: organizationId,
    intent: "sso",
    returnUrl: process.env.APP_BASE_URL + "/settings/sso",
  });
  return link; // redirect the admin here; they configure their IdP themselves
}`,
        explanation: [
          "ensureSignedIn: true turns a missing session into a redirect at the point of use, so a protected page cannot render for an anonymous visitor.",
          "signOut() is a Server Action: it clears the sealed cookie server-side and returns the AuthKit logout URL, which also ends the upstream IdP session.",
          "organizationId and role come from the session, not the URL — a user cannot promote themselves by editing a path segment.",
          "The Admin Portal link is the operational payoff: the customer's IT team enters their own IdP metadata, and you stop exchanging XML by email.",
        ],
      },
    ],
    advanced: [
      "Directory Sync webhooks (dsync.user.created, dsync.user.updated, dsync.group.user_added) keep your user table current before anyone signs in; verify the signature and make handlers idempotent.",
      "Fine-grained authorisation (FGA) evaluates relationships like 'this user can edit this document', instead of flattening everything into roles.",
      "Audit Logs export security-relevant events in a schema SOC 2 reviewers accept, which shortens enterprise security reviews.",
      "Per-organisation auth policy lets one customer require MFA while another allows passkeys only, without a second deployment.",
      "Admin Portal for both SSO and Directory Sync means a new enterprise customer onboards without your team in the loop.",
      "Sealed sessions are stateless: scaling is trivial, but true server-side revocation needs short session lifetimes plus a logout broadcast.",
    ],
    bestPractices: [
      "Generate WORKOS_COOKIE_PASSWORD with openssl rand -base64 32 and keep it stable — changing it invalidates every session.",
      "Match the redirect URI exactly in three places: dashboard, NEXT_PUBLIC_WORKOS_REDIRECT_URI, and the callback route.",
      "Use the Admin Portal instead of collecting IdP metadata by hand; hand-collected metadata is the usual source of broken SAML.",
      "Verify webhook signatures and de-duplicate by event id before writing.",
      "Authorise per organisation on the server; a valid session says who the user is, not which tenant's data they may read.",
      "Keep staging and production environments separate; staging connections are free and safe to experiment with.",
    ],
    mistakes: [
      "Copying middleware.ts into a Next.js 16 app and skipping proxy.ts, which leaves the auth boundary on the deprecated path.",
      "Redirecting from the proxy without forwarding authkit headers, so the refreshed cookie is thrown away.",
      "Building your own SSO settings UI when the Admin Portal already covers the whole flow.",
      "Forgetting the Initiate login URI, which breaks invitation and password-reset emails.",
      "Assuming AuthKit is free forever with SSO — the free allowance covers users, not enterprise connections.",
      "Treating Directory Sync as a login feature; it also needs deprovisioning, or ex-employees linger in your database.",
    ],
    performance: [
      "Scope the proxy matcher to routes that need auth; a sealed-cookie decrypt on every asset request is wasted work.",
      "Read the session with withAuth in Server Components and pass down only the fields the UI needs.",
      "Do not block first paint on a client useAuth() call — render the shell and hydrate the personalised part.",
      "Cache organisation metadata and directory groups at the edge or in your database; do not call the WorkOS API during render.",
      "Preconnect to the AuthKit domain so the redirect to sign-in starts sooner on slow networks.",
    ],
    useCases: [
      "B2B SaaS whose enterprise pipeline keeps stalling on SSO questionnaires.",
      "Product that needs SCIM provisioning and audit logs to pass a customer's security review.",
      "App already using another IdP for consumer login that wants enterprise SSO added alongside.",
      "Multi-tenant platform where each customer wants to control their own MFA and session policy.",
    ],
    interview: [
      {
        q: "When would you pick WorkOS over Auth0 or Clerk?",
        a: "When the hard problem is enterprise federation rather than consumer login. WorkOS prices per connection, not per user, includes Directory Sync and an Admin Portal where customers configure their own IdP, and ships audit logs. If you need a polished prebuilt consumer UI and organisations with rich roles, Clerk fits better; if you need a general-purpose identity platform with custom rules and a huge connection catalogue, Auth0 does.",
      },
      {
        q: "What does AuthKit actually do that plain OIDC would not?",
        a: "It hosts the authorization server and the sign-in UI: password, social, passkey, MFA, and enterprise routing are already built. You still implement the client side — redirect, state and PKCE checks, code exchange, sealed session — through the SDK rather than by hand.",
      },
      {
        q: "Why is the session cookie described as sealed?",
        a: "It is encrypted and authenticated with WORKOS_COOKIE_PASSWORD, so the browser cannot read or alter its contents. Tampering fails the authentication check, and rotating the password invalidates all sessions at once.",
      },
      {
        q: "How does SCIM differ from SSO?",
        a: "SSO authenticates a user who is present. SCIM pushes the directory — creates, updates, deactivations — so the account exists and is correct before anyone signs in, and disappears when they leave. Without deprovisioning, SSO alone leaves stale accounts behind.",
      },
      {
        q: "The free tier says one million users. What is the catch?",
        a: "AuthKit user management is free to a million MAUs, but each enterprise SSO or Directory Sync connection in production is billed at roughly 125 dollars a month, falling with volume. Cost tracks how many companies demand SSO, not how many people sign in.",
      },
    ],
    exercises: [
      "Add AuthKit to a Next.js 16 app and trace what the proxy writes on the first unauthenticated request.",
      "Remove the header forwarding from a composable proxy and observe the session being lost on redirect — then restore it.",
      "Create an enterprise connection with the built-in test IdP and sign in through it.",
      "Write a Directory Sync webhook handler that deactivates a user and prove a repeat delivery is harmless.",
      "Generate an Admin Portal link and walk through onboarding as if you were the customer's IT admin.",
    ],
    docs: [
      { label: "WorkOS — AuthKit with Next.js", href: "https://workos.com/docs/user-management/nextjs" },
      { label: "WorkOS — AuthKit sessions", href: "https://workos.com/docs/authkit/sessions" },
      { label: "WorkOS — Single Sign-On", href: "https://workos.com/docs/sso" },
      { label: "WorkOS — Directory Sync", href: "https://workos.com/docs/directory-sync" },
      { label: "WorkOS — Admin Portal", href: "https://workos.com/docs/admin-portal" },
      { label: "WorkOS — Pricing", href: "https://workos.com/pricing" },
      { label: "Next.js — Proxy file convention", href: "https://nextjs.org/docs/app/api-reference/file-conventions/proxy" },
      { label: "OWASP — SAML Security Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/SAML_Security_Cheat_Sheet.html" },
    ],
    related: ["auth-ui", "nextjs", "frontend-security", "auth0", "clerk", "production-frontend"],
    projects: ["auth-interface"],
  },
];
