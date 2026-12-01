import type { Technology } from "./types";

export const authCore: Technology[] = [
  {
    slug: "auth-fundamentals",
    name: "Authentication Fundamentals",
    domain: "auth",
    level: "Beginner",
    featured: true,
    summary:
      "Identity vs permission, sessions and cookies, OAuth/OIDC, RBAC and ABAC, multi-tenancy, passkeys and MFA, CSRF, and account enumeration.",
    what:
      "Authentication is the set of mechanisms that answer one question — who is making this request — and then keep that answer stable across many requests. Authorization is a separate question — what may this identity do here. Everything else in the domain (cookies, tokens, OAuth, roles, passkeys) exists to make one of those two answers trustworthy.",
    why:
      "Every product with accounts has a security boundary, and on the web that boundary is the server, not the page. Understanding the model prevents the expensive class of bugs where a UI hides a button and everyone assumes the data is protected, or where a token is trusted because it arrived in a cookie, or where a login form quietly tells attackers which emails exist.",
    how:
      "A request arrives with credentials: a password, a one-time code, a passkey signature, or a token from an identity provider. The server verifies them, then issues its own proof of identity — normally an opaque session id in an HttpOnly cookie, looked up in a session table on each request, or a signed token it can verify without a lookup. Later requests carry that proof automatically because browsers attach cookies to the origin. Authorization then runs against the resolved identity on every read and write: a role check (RBAC), an attribute check (ABAC), or a relationship check (ReBAC), always scoped to the tenant that owns the row. Federated login swaps the password step for a redirect: the app sends the user to the provider with state and a PKCE challenge, the provider returns a code to a pre-registered redirect URI, and the server exchanges that code for tokens and then mints its own session. The frontend's job is to render the right screen for the current state and to never be the thing that enforces access.",
    prerequisites: ["how-the-web-works", "html", "forms-validation", "frontend-security"],
    roadmap: [
      "Authentication vs authorization, and why only the server decides",
      "Cookies: Set-Cookie, domain, path, expiry, and the HttpOnly/Secure/SameSite flags",
      "Stateful sessions vs signed tokens; what each one can and cannot revoke",
      "Passwords done correctly: hashing, blocklists, rate limits, no composition rules",
      "OAuth 2.1 authorization code flow with PKCE, then OIDC identity and ID token claims",
      "Authorization models: RBAC, ABAC, ReBAC, and tenant scoping",
      "MFA and passkeys: TOTP, WebAuthn, step-up for sensitive actions",
      "CSRF, XSS, and CORS — three different problems people confuse",
      "Account enumeration, redirect safety, and session lifecycle (expiry, revocation, logout everywhere)",
    ],
    concepts: [
      "Authentication (who) vs authorization (what)",
      "Session id in an HttpOnly cookie vs bearer token in storage",
      "Cookie flags: HttpOnly, Secure, SameSite=Lax/Strict/None, Path, Max-Age",
      "Session fixation and session rotation on privilege change",
      "OAuth 2.1 roles: resource owner, client, authorization server, resource server",
      "PKCE (code verifier and challenge) and exact redirect URI matching",
      "OIDC ID token: issuer, audience, expiry, nonce, signature",
      "RBAC (roles), ABAC (attributes), ReBAC (relationships)",
      "Multi-tenancy: every query scoped by tenant id, never by client input alone",
      "Passkeys (WebAuthn) and TOTP as second factors",
      "CSRF: cross-site requests that ride existing cookies",
      "Account enumeration through error copy, timing, and sign-up/reset flows",
      "Open redirect via an unvalidated next parameter",
    ],
    examples: [
      {
        title: "Session-aware header (UI only)",
        language: "html",
        code: `<header style="display:flex;gap:12px;align-items:center;font-family:system-ui;padding:12px;border-bottom:1px solid #ddd">
  <strong>Acme</strong>
  <span id="who" style="color:#555">Checking session…</span>
  <button id="signin" hidden>Sign in</button>
  <button id="signout" hidden>Sign out</button>
</header>
<p id="note" style="font-family:system-ui;padding:0 12px;color:#555"></p>

<script>
  // A fake session for the demo. A real app keeps it in an HttpOnly cookie
  // that the browser sends automatically and page script cannot read.
  let session = null;

  const who = document.getElementById('who');
  const signin = document.getElementById('signin');
  const signout = document.getElementById('signout');
  const note = document.getElementById('note');

  function render() {
    if (session) {
      who.textContent = 'Signed in as ' + session.name;
      signin.hidden = true;
      signout.hidden = false;
      note.textContent =
        'The header only changes what you see. The API checks the session on every request.';
    } else {
      who.textContent = 'Not signed in';
      signin.hidden = false;
      signout.hidden = true;
      note.textContent =
        'Hiding a button is not access control: the server still rejects the request.';
    }
  }

  signin.addEventListener('click', () => {
    session = { name: 'Ada', role: 'member' };
    render();
  });
  signout.addEventListener('click', () => {
    session = null;
    render();
  });

  render();
</script>`,
        explanation: [
          "Three states matter in every auth UI: unknown (still loading), signed out, signed in. Render each one explicitly instead of guessing.",
          "The demo holds the session in memory so it can run in a sandbox; a real session lives in an HttpOnly cookie the page cannot read.",
          "Signing out clears local UI state, but the real invalidation happens when the server destroys or revokes the session row.",
          "The note is the point of the example: the header is experience, the API is enforcement.",
        ],
      },
      {
        title: "A Route Handler that sets a hardened session cookie",
        language: "ts",
        code: `// app/api/session/route.ts — not runnable here; needs a running Next.js server.
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { signIn } from "@/lib/auth/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email : "";
  const password = typeof body?.password === "string" ? body.password : "";

  const result = await signIn(email, password);

  if (!result.ok) {
    // One response for unknown email, wrong password, and locked account:
    // different copy here is how account enumeration starts.
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set("session", result.token, {
    httpOnly: true, // document.cookie cannot read it
    secure: process.env.NODE_ENV === "production", // http://localhost in dev
    sameSite: "lax", // blocks cross-site POSTs, keeps top-level link navigation
    path: "/",
    expires: result.expiresAt,
  });

  return NextResponse.json({ user: result.user });
}`,
        explanation: [
          "cookies() is async in this Next.js version, so it must be awaited before set().",
          "HttpOnly is the big one: an injected script cannot exfiltrate the session, which is why localStorage tokens keep showing up in breach reports.",
          "SameSite=lax stops a third-party page from submitting a form that rides the cookie, while normal link navigation still works.",
          "secure is conditional only so local http development still works; production must never send the cookie over plain http.",
          "The cookie value is opaque and server-verified. It is not a claim the client is allowed to author.",
        ],
      },
      {
        title: "Authorization in one place: role plus tenant",
        language: "ts",
        code: `// lib/dal.ts — not runnable here; runs on the server inside Next.js.
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { readSession } from "@/lib/auth/session";

// cache() means several Server Components in one render share a single lookup.
export const getViewer = cache(async () => {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;
  return readSession(token); // { userId, role, orgId } or null
});

export async function requireOrgAdmin(orgId: string) {
  const viewer = await getViewer();
  if (!viewer) throw new Error("UNAUTHENTICATED");

  // ABAC first: the row must belong to the caller's tenant. A role check
  // alone lets an admin of org A edit org B by changing the id in the URL.
  if (viewer.orgId !== orgId) throw new Error("FORBIDDEN");

  // RBAC second: within the tenant, is this role allowed to act?
  if (viewer.role !== "owner" && viewer.role !== "admin") {
    throw new Error("FORBIDDEN");
  }

  return viewer;
}`,
        explanation: [
          "import 'server-only' makes an accidental client import a build error instead of a leaked module.",
          "readSession does the lookup; getViewer only reads the cookie, so a forged or expired token resolves to null rather than a user.",
          "The tenant check is the fix for the classic horizontal privilege escalation: valid session, wrong organisation.",
          "Call requireOrgAdmin from every mutation and every data read that returns tenant data — not only from the page that renders the button.",
        ],
      },
      {
        title: "Read what the server actually sent",
        language: "bash",
        code: `# Not runnable here: hits a real endpoint.
curl -si -X POST https://app.example.com/api/session \\
  -H 'content-type: application/json' \\
  -d '{"email":"ada@example.com","password":"correct horse battery staple"}'`,
        explanation: [
          "The -i flag prints response headers, which is where the session contract lives.",
          "Expect: set-cookie with HttpOnly, Secure, SameSite=Lax (or Strict) and a bounded expiry, never a value readable from JavaScript.",
          "A Set-Cookie without HttpOnly, or with SameSite=None and no Secure, is a finding worth reporting even if the login works.",
          "Repeat the call twice: a fresh session id each time means no session fixation. The same id means the server is reusing a pre-login session.",
        ],
      },
    ],
    advanced: [
      "Silent SSO: an OIDC prompt=none request in an iframe or top-level redirect, plus a maximum authentication age so a stale provider session cannot stand in for a fresh one.",
      "Token revocation reality: opaque sessions die when the row is deleted; a stateless JWT cannot be revoked before expiry without a denylist or a short access-token lifetime plus refresh rotation.",
      "Step-up authentication: keep the session's authentication level and require a fresh passkey or TOTP before changing email, adding a payment method, or deleting an organisation.",
      "Passkey sign-in with conditional UI: autocomplete=\"webauthn\" lets the browser offer a passkey inside the email field, and the server stores only the credential public key.",
      "Tenant isolation at the database layer: row-level security policies or a query helper that injects the tenant id so a forgotten where clause cannot cross tenants.",
      "Session inventory: list active devices with last-seen time and IP, and let the user revoke one or all. This is the feature that makes 'log out everywhere' honest.",
      "Account enumeration hardening beyond copy: equalise response time on unknown-email sign-in (hash a dummy password), and answer sign-up and reset with 'if that account exists, we sent an email'.",
      "CSRF beyond SameSite: origin and sec-fetch-site checks on state-changing requests, plus a double-submit token when the cookie policy must allow cross-site embedding.",
    ],
    bestPractices: [
      "Treat the server as the only authorization boundary; client checks are UX and can be bypassed with devtools or a direct request.",
      "Keep sessions in HttpOnly, Secure, SameSite cookies set by the server, and rotate the session id on sign-in and privilege change.",
      "Give one generic failure message for all credential errors, and keep timing similar across the branches.",
      "Validate every redirect target against a same-origin allowlist before navigating after login.",
      "Scope every query by tenant/organisation id from the session, never from a request parameter alone.",
      "Prefer a maintained auth library or provider for passwords, MFA, and OAuth; hand-roll only when you can test it properly.",
      "Set explicit session lifetimes: an overall expiry plus an inactivity timeout, and a shorter window for sensitive actions.",
      "Log authentication events (sign-in, failure, revocation) without logging credentials or raw session tokens.",
    ],
    mistakes: [
      "Confusing authentication with authorization: a signed-in user is not automatically allowed to read the row with that id in the URL.",
      "Storing access tokens in localStorage, where any XSS payload can read and replay them.",
      "Adding SameSite=None without Secure, or dropping SameSite entirely and relying on the browser default.",
      "Reusing the pre-login session id after authentication, which leaves the app open to session fixation.",
      "Different error copy for unknown account and wrong password, and different response times for the same two branches.",
      "Checking a role but not the tenant, so an admin of one organisation can edit another organisation's data.",
      "Redirecting to an unvalidated next parameter and turning the login page into an open redirect.",
      "Assuming CORS protects the API: CORS restricts browser reads, not server-side enforcement, and not requests from non-browser clients.",
      "Long-lived JWTs with no refresh rotation, so a stolen token stays valid for weeks and cannot be revoked.",
    ],
    performance: [
      "Session validation is on the critical path of every request: an indexed unique lookup on the token hash costs well under a millisecond, while verifying a signed token costs CPU per request and blocks the event loop on large batches.",
      "Avoid a session query per component. Resolve the viewer once per render with React cache(), or attach it in a proxy and read it from a header, then pass it down as props.",
      "Do not block the whole document on the session request; render the shell and stream the authenticated region so the first paint is not an empty spinner.",
      "Password hashing is intentionally expensive: keep Argon2 parameters at the OWASP floor rather than maxing them, and run sign-in on a route that can absorb the 20-50 ms cost under load.",
      "Rate limit by account and by IP with a cheap store (Redis or an in-memory sliding window per instance) so a credential-stuffing burst cannot multiply hashing cost into an outage.",
    ],
    useCases: [
      "SaaS product with email/password plus Google and GitHub sign-in, where a session cookie gates a dashboard.",
      "B2B app where users belong to organisations and roles differ per organisation.",
      "Admin console that requires a second factor and a fresh step-up before destructive actions.",
      "Consumer app that uses passkeys as the primary sign-in method with email as recovery.",
      "Internal tool that federates to a company identity provider over OIDC or SAML instead of holding passwords at all.",
    ],
    interview: [
      {
        q: "What is the difference between authentication and authorization?",
        a: "Authentication establishes identity — who is making the request. Authorization decides whether that identity may perform a specific action on a specific resource. A request can be authenticated and still be forbidden, and authorization must be re-checked on every request rather than decided once at login.",
      },
      {
        q: "Why an HttpOnly cookie instead of a token in localStorage?",
        a: "HttpOnly keeps the credential out of reach of JavaScript, so an XSS payload cannot read and exfiltrate it. It also lets the server control expiry and revocation. localStorage is readable by any script on the origin and survives across tabs, which turns a single injection into a durable account takeover.",
      },
      {
        q: "How does the OAuth authorization code flow with PKCE work?",
        a: "The app redirects to the authorization server with client id, redirect URI, scope, state, and a hash of a random code verifier. The user authenticates there, and the server returns a short-lived code plus the state. The app checks state, then exchanges the code and the verifier for tokens, and finally mints its own session cookie. PKCE means a stolen code is useless without the verifier.",
      },
      {
        q: "What is account enumeration and how do you prevent it?",
        a: "It is any signal that reveals whether an account exists: distinct error messages, different timing, different status codes, or a sign-up form that rejects a taken email. Prevent it with one generic message and comparable timing for all credential failures, and with neutral responses on sign-up and password reset such as 'if that address exists, we sent an email'.",
      },
      {
        q: "Why is a role check alone not enough in a multi-tenant app?",
        a: "A role is global to the identity but permissions are scoped to a tenant. If you check only that the user is an admin, an admin of one organisation can pass another organisation's id and act on its data. You must verify that the resource belongs to the caller's tenant before checking the role.",
      },
      {
        q: "What does SameSite=Lax actually protect against?",
        a: "It stops the browser from attaching the cookie to cross-site subrequests such as form posts, image loads, and fetch calls, which is the mechanism behind CSRF. It still sends the cookie on top-level GET navigation, so state-changing actions must remain POST and still benefit from an origin check.",
      },
    ],
    exercises: [
      "Take a sign-in form and write down every observable difference between an unknown email and a wrong password; remove each one.",
      "Add session rotation to a toy login: issue a new session id on success and delete the old row, then confirm the old cookie no longer works.",
      "Implement an organisation switcher where the server rejects any organisation id that is not in the user's membership list.",
      "Sketch the redirect chain for Google sign-in, labelling state, code verifier, code, ID token, and your own session cookie.",
      "Given a Set-Cookie header, list which flags are missing and what attack each missing flag enables.",
      "Write the copy for sign-up, sign-in, and password reset that reveals nothing about whether an account exists.",
    ],
    docs: [
      { label: "OWASP — Authentication Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html" },
      { label: "OWASP — Session Management Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html" },
      { label: "OWASP — Authorization Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" },
      { label: "NIST SP 800-63B — Digital Identity Guidelines", href: "https://pages.nist.gov/800-63-4/sp800-63b.html" },
      { label: "Next.js — Authentication guide", href: "https://nextjs.org/docs/app/guides/authentication" },
      { label: "OIDC Core specification", href: "https://openid.net/specs/openid-connect-core-1_0.html" },
      { label: "RFC 9700 — OAuth 2.0 Security Best Current Practice", href: "https://www.rfc-editor.org/rfc/rfc9700.html" },
      { label: "passkeys.dev — What are passkeys?", href: "https://passkeys.dev/docs/intro/what-are-passkeys/" },
    ],
    related: ["auth-ui", "custom-auth", "nextjs", "frontend-security"],
    projects: ["auth-interface"],
  },
  {
    slug: "custom-auth",
    name: "Custom Authentication From Scratch",
    domain: "auth",
    level: "Advanced",
    summary:
      "Password hashing with Argon2id, sign-up and sign-in, a session table, HttpOnly cookies, CSRF, rate limiting, email verification, password reset, and logout everywhere.",
    what:
      "A complete, self-hosted authentication system: your own users table, your own password hashes, your own session records, and your own cookies. No identity provider and no auth library doing the hard parts — which means every hard part is now yours to get right.",
    why:
      "You build it when you cannot use a provider: an air-gapped deployment, a data-residency requirement, a product where the identity model is the product, or a codebase that must own every dependency. It is also the fastest way to understand what libraries actually do, which makes you much harder to fool when evaluating one.",
    how:
      "Sign-up normalises the email, checks it against a blocklist of breached passwords, hashes the password with Argon2id using a per-password salt, and inserts a user. Sign-in looks the user up, verifies the password against the stored hash, and then creates a session: a random 256-bit token goes to the browser in an HttpOnly cookie, and only a SHA-256 hash of that token is stored in a sessions table with an expiry. Every later request hashes the incoming cookie, looks up the row, and rejects it if it is missing, expired, or revoked. The session id is rotated on sign-in and on privilege change, so a pre-login id cannot be fixated. State-changing routes are POST plus an origin check plus a CSRF token, and they are rate limited by account and by IP. Email verification and password reset are the same primitive — a single-use random token, stored hashed, with a short expiry and a one-time consume — and logout everywhere is one update that sets revoked_at for every session of that user.",
    prerequisites: ["auth-fundamentals", "nextjs", "typescript", "frontend-security"],
    roadmap: [
      "Threat model first: what a stolen cookie, a stolen hash, and a leaked database each buy an attacker",
      "Password hashing with Argon2id, parameters, salts, and rehashing on login",
      "Sign-up: normalisation, blocklist check, generic responses, email verification",
      "Sign-in: constant-cost verification, rate limiting, session creation",
      "Sessions: random token, hash at rest, expiry, rotation, revocation, device list",
      "Cookie hardening and the CSRF strategy that matches it",
      "Password reset as a single-use token flow",
      "Logout, logout everywhere, and cleanup of expired rows",
      "Operational hardening: logging, alerts, secret management, and a migration path to a provider",
    ],
    concepts: [
      "Argon2id: memory cost, time cost, parallelism, per-password salt",
      "Why fast hashes (SHA-256, MD5) are wrong for passwords",
      "PHC string format and verifying without comparing strings",
      "Rehash on login when parameters change",
      "Session token: random, opaque, hashed at rest, never in logs",
      "Session rotation and fixation prevention",
      "HttpOnly, Secure, SameSite, and cookie prefixes",
      "CSRF: origin check, double-submit token, and SameSite as defence in depth",
      "Rate limiting by account, by IP, and by action",
      "Single-use tokens for verification and reset",
      "Email enumeration resistance in every flow",
      "Dummy hash for unknown users to equalise timing",
      "Logout everywhere via revoked_at on all sessions",
    ],
    examples: [
      {
        title: "Password field that follows current guidance",
        language: "html",
        code: `<form id="signup" novalidate style="max-width:360px;font-family:system-ui;display:grid;gap:12px">
  <label for="password">Password
    <input id="password" type="password" autocomplete="new-password" required
           aria-describedby="hint feedback" style="display:block;width:100%" />
  </label>
  <p id="hint" style="margin:0;font-size:13px;color:#555">
    At least 15 characters. A passphrase beats a clever word.
  </p>
  <p id="feedback" role="status" style="margin:0;min-height:1.2em;font-size:14px"></p>
  <button type="submit">Create account</button>
</form>

<script>
  // Client checks are UX. The server repeats every one of them and never
  // trusts this result. Keep the rules identical so copy never contradicts.
  const form = document.getElementById('signup');
  const password = document.getElementById('password');
  const feedback = document.getElementById('feedback');
  const blocked = new Set(['passwordpassword', 'letmeinletmein', '123456789012345']);

  function evaluate() {
    const value = password.value;
    if (!value) return { tone: '#555', text: '' };
    if (value.length < 15) return { tone: '#b45309', text: 'Too short: add ' + (15 - value.length) + ' more characters.' };
    if (value.length > 128) return { tone: '#b45309', text: 'Keep it under 128 characters.' };
    if (blocked.has(value.toLowerCase())) return { tone: '#b91c1c', text: 'This password is on a common-password list. Pick another.' };
    return { tone: '#15803d', text: 'Good length. Reused from another site? Change it there too.' };
  }

  password.addEventListener('input', () => {
    const result = evaluate();
    feedback.textContent = result.text;
    feedback.style.color = result.tone;
    password.setAttribute('aria-invalid', result.tone === '#b91c1c' ? 'true' : 'false');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (evaluate().tone !== '#15803d') {
      feedback.textContent = 'Fix the password before continuing.';
      feedback.style.color = '#b91c1c';
      return;
    }
    // Real submit: POST to the server action, which hashes with Argon2id.
    feedback.textContent = 'Account created. Check your email to verify it.';
    feedback.style.color = '#15803d';
  });
</script>`,
        explanation: [
          "Fifteen characters is the NIST floor for a password used on its own; eight is allowed only when a second factor is always required.",
          "There are no character-class requirements — no forced capitals, digits, or symbols — because they push people toward predictable substitutions.",
          "A short blocklist demonstrates the real defence: reject known and breached passwords instead of demanding complexity.",
          "Paste is never blocked, and autocomplete=new-password lets password managers generate and store a strong value.",
          "aria-invalid plus a role=status region means the guidance is announced, not just coloured.",
          "The server must repeat all of this, including the blocklist and the length cap, because the form can be bypassed entirely.",
        ],
      },
      {
        title: "Hash and verify with Argon2id",
        language: "ts",
        code: `// lib/auth/password.ts — server only. Not runnable in the browser.
import { hash, verify, needsRehash } from "@node-rs/argon2";

// OWASP floor: 19 MiB memory, 2 iterations, 1 lane.
const options = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

export function hashPassword(password: string) {
  // A random salt is generated and embedded in the returned PHC string.
  return hash(password, options);
}

export async function checkPassword(storedHash: string, password: string) {
  try {
    const ok = await verify(storedHash, password);
    // Parameters change over time; upgrade the row on the next good sign-in.
    return { ok, rehash: ok && needsRehash(storedHash, options) };
  } catch {
    return { ok: false, rehash: false }; // corrupt or truncated hash row
  }
}

// Used when the email is unknown, so both branches cost the same time.
export const DUMMY_HASH = await hashPassword("not-a-real-password");`,
        explanation: [
          "Argon2id is memory-hard: an attacker cannot trade memory for speed the way a GPU rig does with bcrypt or SHA-256.",
          "The salt is per password and lives inside the stored string, so two users with the same password get different hashes.",
          "Never compare hashes with ===; verify() does the constant-time comparison and parses the parameters from the stored string.",
          "needsRehash is what lets you raise cost over time without a migration: rows upgrade themselves as users sign in.",
          "DUMMY_HASH removes the timing tell that an unknown email returns before any hashing happens.",
        ],
      },
      {
        title: "Sign-in: verify, rate limit, create a session",
        language: "ts",
        code: `// app/actions/sign-in.ts — runs on the server only.
"use server";
import { cookies } from "next/headers";
import { randomBytes, createHash } from "node:crypto";
import { db } from "@/lib/db";
import { checkPassword, DUMMY_HASH, hashPassword } from "@/lib/auth/password";
import { hitLimit } from "@/lib/auth/rate-limit";

const MAX_AGE_DAYS = 30;

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (await hitLimit({ key: "signin:" + email, limit: 10, windowSec: 900 })) {
    return { error: "Too many attempts. Try again in a few minutes." };
  }

  const user = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.email, email),
  });

  const check = await checkPassword(user?.passwordHash ?? DUMMY_HASH, password);
  if (!user || !check.ok) {
    return { error: "Invalid email or password." };
  }

  if (check.rehash) {
    await db.update(users).set({ passwordHash: await hashPassword(password) })
      .where(eq(users.id, user.id));
  }

  // Store only the hash of the token, so a leaked table cannot be replayed.
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + MAX_AGE_DAYS * 86_400_000);

  await db.insert(sessions).values({ userId: user.id, tokenHash, expiresAt });

  const cookieStore = await cookies();
  cookieStore.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return { ok: true };
}`,
        explanation: [
          "The rate limiter runs before any hashing, so a credential-stuffing burst cannot turn into CPU exhaustion.",
          "The lookup and the hash run even when the user does not exist, which keeps success and failure on the same time budget.",
          "The password is rehashed silently when parameters have moved on; the user never notices.",
          "Only the SHA-256 of the session token is stored. A database dump then contains no usable cookie.",
          "The session row is created before the cookie is set, so a cookie that arrives at the server always has something to resolve.",
        ],
      },
      {
        title: "Sessions table and logout everywhere",
        language: "ts",
        code: `// lib/db/schema.ts — Drizzle schema, not runnable here.
export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    lastUsedAt: timestamp("last_used_at").defaultNow().notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    revokedAt: timestamp("revoked_at"),
    ip: text("ip"),
    userAgent: text("user_agent"),
  },
  (table) => [index("sessions_user_idx").on(table.userId)],
);

// Revoke every session for a user — "log out everywhere".
export async function revokeAllSessions(userId: string, exceptId?: string) {
  await db.update(sessions)
    .set({ revokedAt: new Date() })
    .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)));
  await db.delete(sessions).where(and(eq(sessions.userId, userId), lt(sessions.expiresAt, new Date())));
}`,
        explanation: [
          "A unique index on token_hash makes the per-request lookup a single index probe.",
          "revoked_at rather than a delete keeps an audit trail and makes 'sign out other devices' inspectable.",
          "The user index makes logout-everywhere O(sessions for that user), not a table scan.",
          "Delete expired rows on a schedule too; revoked_at alone grows the table forever.",
          "A password reset must call the same revoke function, otherwise a stolen session survives the fix.",
        ],
      },
    ],
    advanced: [
      "Password reset done safely: always respond the same way, store only the hash of the reset token, expire it in 15-60 minutes, consume it atomically, and revoke all sessions after the change.",
      "Cookie prefixes: __Host-session forces Secure, Path=/, and no Domain, which stops a subdomain from overwriting your session cookie.",
      "CSRF defence in depth: SameSite=Lax plus an Origin/Sec-Fetch-Site check on every mutation plus a per-session double-submit token in the form.",
      "Session binding trade-offs: binding to a user agent or coarse IP range raises hijack cost but breaks mobile networks and travellers, so it belongs behind a risk score, not a hard rule.",
      "Sliding expiry with an absolute cap: refresh lastUsedAt within the window but force re-authentication after 30 days regardless of activity.",
      "Breach-password checks: hash the candidate locally and query a k-anonymity range API, or ship a static blocklist if the deployment has no outbound network.",
      "Multi-step sign-up: verify the email before the account can sign in, and let the verification token double as the first-session claim.",
      "Migration escape hatch: keep an auth adapter boundary so moving to Better Auth, Auth.js, or a hosted provider later is one module, not a rewrite.",
      "Operational alarms: alert on spikes in failed sign-ins per IP, on reset-token brute force, and on any session lookup that fails signature or format checks.",
    ],
    bestPractices: [
      "Use Argon2id at the OWASP floor (19 MiB, 2 iterations, 1 lane) and store the full PHC string so parameters travel with the hash.",
      "Store only a hash of the session token, and treat the raw token as a secret that never reaches logs, analytics, or error reports.",
      "Rotate the session id on sign-in, on privilege change, and after a password reset.",
      "Rate limit by account and by IP before doing any expensive work, and return a clear retry window.",
      "Make every response identical for unknown accounts and wrong passwords, including timing.",
      "Bind CSRF protection to the cookie policy you actually use, and check Origin on every state-changing request.",
      "Expire verification and reset tokens quickly, make them single-use, and invalidate them on use.",
      "Keep the auth module small, server-only, and covered by tests for the unhappy paths as well as the happy one.",
      "Write down the recovery story: lost passkey, lost email, compromised account — before launch, not during an incident.",
    ],
    mistakes: [
      "Hashing passwords with SHA-256, MD5, or a fast HMAC and calling it done.",
      "Storing the session token in plaintext in the database, then wondering what a read-only leak gives an attacker.",
      "Comparing hashes or tokens with === instead of a constant-time comparison.",
      "Using Math.random() for tokens; it is not a cryptographic generator.",
      "Skipping session rotation on login, which leaves the app open to fixation.",
      "Setting the cookie in client code, where it cannot be HttpOnly.",
      "Implementing CSRF protection as a header check that the browser cannot send cross-origin but forgetting the cookie is still attached to a plain form post.",
      "Returning a different error or status for a duplicate email on sign-up, handing attackers an enumeration oracle.",
      "Leaving the reset token valid after a successful reset, or letting it be reused.",
      "Forgetting to revoke sessions on password change, so the attacker's session outlives the fix.",
      "Logging the request body on the sign-in route and writing plaintext passwords into your log pipeline.",
    ],
    performance: [
      "Argon2 parameters are a deliberate CPU and memory cost: at 19 MiB and 2 iterations a sign-in costs tens of milliseconds, so keep concurrency bounded or a burst of logins will spike memory and latency together.",
      "Rate limit before hashing. An unprotected sign-in endpoint is an amplification vector: cheap requests, expensive server work.",
      "Cache the resolved session per request with React cache(), and skip the database entirely for requests that carry no cookie.",
      "Index token_hash uniquely and compare on the hash, so a lookup is one B-tree probe rather than a scan or a decrypt.",
      "Prune expired sessions on a schedule with a bounded batch, and keep the hot table small; a sessions table that grows without limit slows every request.",
      "Move email sending off the request path — enqueue verification and reset mail so a slow SMTP server cannot stall sign-up.",
    ],
    useCases: [
      "A product that must keep all identity data in its own database for residency or compliance reasons.",
      "An internal tool on a network with no route to an external identity provider.",
      "A learning platform or developer tool where understanding the mechanics is part of the value.",
      "A prototype that needs working auth today and a clean seam for replacing it with a provider later.",
      "A codebase with strict dependency review that cannot add a third-party auth vendor.",
    ],
    interview: [
      {
        q: "Why is bcrypt or Argon2id used for passwords instead of SHA-256?",
        a: "SHA-256 is designed to be fast, so an attacker with a GPU can test billions of candidates per second. Argon2id and bcrypt are deliberately slow and tunable, and Argon2id is also memory-hard, which blunts parallel hardware. A per-password salt additionally prevents precomputed tables from being reused across a breach.",
      },
      {
        q: "Why store a hash of the session token instead of the token?",
        a: "The session token is a bearer credential: whoever has it is the user. If the database is read, plaintext tokens can be replayed directly. Storing a hash means the dump yields nothing usable, because the server only ever compares hashes of tokens it receives.",
      },
      {
        q: "What is session fixation and how do you prevent it?",
        a: "An attacker plants a session id the victim will use, then rides that id after the victim authenticates. Prevent it by never accepting a session id from the client for a new login: always issue a fresh random id on authentication, delete the previous session, and rotate again on privilege changes.",
      },
      {
        q: "Why hash a dummy password when the email does not exist?",
        a: "Returning early makes the unknown-email branch measurably faster, which is an enumeration oracle even with identical error text. Hashing a fixed dummy value keeps both branches within the same time budget, so an attacker cannot distinguish them by timing.",
      },
      {
        q: "How do password reset tokens work safely?",
        a: "Generate a high-entropy random token, store only its hash with a user id and a short expiry, and email the raw token in a link. On use, look up by hash, verify it is unexpired and unused, consume it atomically, then update the password, revoke all sessions, and notify the user. Always respond identically whether or not the address exists.",
      },
      {
        q: "What does logout everywhere actually require?",
        a: "Server-side state. Either revoke every session row for the user or bump a per-user session version that every validation checks. Stateless JWTs cannot do this without a denylist or very short lifetimes, which is the trade-off you accept when choosing them.",
      },
    ],
    exercises: [
      "Implement sign-up and sign-in with Argon2id, then dump the users table and confirm no plaintext password or reusable token is present.",
      "Add a dummy-hash path for unknown emails and measure the timing difference before and after.",
      "Build a sessions page listing device, IP, and last-used time, with a button that revokes one session and another that revokes all.",
      "Implement password reset end to end, including single use, expiry, and full session revocation after the change.",
      "Add an Origin check and a double-submit CSRF token to a mutation, then try to bypass it with a cross-site form post.",
      "Write a test that proves a forged, expired, and revoked cookie all resolve to signed-out state.",
      "Add rate limiting to sign-in and prove that the eleventh attempt inside the window is rejected without hashing.",
    ],
    docs: [
      { label: "OWASP — Password Storage Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html" },
      { label: "OWASP — CSRF Prevention Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html" },
      { label: "OWASP — Session Management Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html" },
      { label: "NIST SP 800-63B — Digital Identity Guidelines", href: "https://pages.nist.gov/800-63-4/sp800-63b.html" },
      { label: "RFC 9106 — Argon2 password hashing", href: "https://www.rfc-editor.org/rfc/rfc9106.html" },
      { label: "Next.js — Authentication guide", href: "https://nextjs.org/docs/app/guides/authentication" },
      { label: "Node.js — crypto module (randomBytes, timingSafeEqual)", href: "https://nodejs.org/api/crypto.html" },
      { label: "OWASP ASVS — verification requirements", href: "https://owasp.org/www-project-application-security-verification-standard/" },
    ],
    related: ["auth-fundamentals", "auth-ui", "nextjs", "frontend-security"],
    projects: ["auth-interface", "admin-dashboard"],
  },
];
