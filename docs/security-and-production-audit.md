# Security & Production-Readiness Audit

This document summarizes the security vulnerabilities, runtime bugs, architectural risks, and operational gaps identified in **Mystery Message**, along with recommended remediations.

---

## 1. Critical & High-Severity Security Improvements

### 1.1 SSRF & Authentication Bypass Risk in Go Session Verification
- **Location:** [`src/app/api/internal/api/api.go`](../src/app/api/internal/api/api.go) (`AuthenticatedUser`)
- **Risk:** High / Critical
- **Issue:** When `NEXTAUTH_URL_INTERNAL` and `NEXTAUTH_URL` are unset, `AuthenticatedUser` constructs `sessionURL` from untrusted request headers (`X-Forwarded-Proto` and `r.Host`) and forwards the caller's `Cookie` header to it. A spoofed `Host` header can exfiltrate session cookies (SSRF) or return a forged `{"user": {"_id": "...", "username": "..."}}` response to bypass authentication on `get-messages`, `delete-message`, and `accept-messages`.
- **Recommendation:**
  - Fail closed if `NEXTAUTH_URL_INTERNAL` / `NEXTAUTH_URL` is not configured—never trust `r.Host` or `X-Forwarded-Proto`.
  - Better yet, verify the NextAuth JWT directly in Go using `NEXTAUTH_SECRET` to eliminate the internal HTTP round-trip on every authenticated request.

### 1.2 Brute-Forceable Verification Codes & Missing Invalidation
- **Location:** [`src/app/api/verify-code/route.go`](../src/app/api/verify-code/route.go)
- **Risk:** High
- **Issues:**
  - No rate limiting or attempt counter on the 6-digit verification code (900,000 possibilities valid for 1 hour).
  - Plain string comparison (`user.VerifyCode != input.Code`) instead of `crypto/subtle.ConstantTimeCompare`.
  - Verification codes are stored in plaintext in MongoDB and are never cleared after successful verification.
- **Recommendation:**
  - Hash the OTP (e.g., HMAC-SHA256) before storing and compare using constant-time comparison.
  - Enforce a max-attempt limit (e.g., 5 attempts) and shorten expiry (e.g., 10–15 minutes).
  - `$unset` `verifyCode` and `verifyCodeExpiry` immediately upon successful verification.

### 1.3 Missing Rate Limiting & Abuse Protection
- **Locations:**
  - [`src/app/api/send-message/route.go`](../src/app/api/send-message/route.go) — Unauthenticated and unthrottled; can be abused to flood a victim's inbox and hit MongoDB's 16 MB document limit (DoS).
  - [`src/app/api/sign-up/route.go`](../src/app/api/sign-up/route.go) — Unthrottled Resend email sending and bcrypt hashing (email bombing / billing exhaustion / CPU DoS).
  - [`src/app/api/auth/[...nextauth]/options.ts`](../src/app/api/auth/[...nextauth]/options.ts) — No login brute-force protection.
  - [`src/app/api/check-username-unique/route.go`](../src/app/api/check-username-unique/route.go) — Unlimited username enumeration.
- **Risk:** High
- **Recommendation:**
  - Add distributed rate limiting (e.g., Redis / Upstash token bucket or reverse-proxy/WAF rate limits) keyed by IP and target username/email.
  - Add bot protection (e.g., Cloudflare Turnstile / hCaptcha) on `/api/send-message` and `/api/sign-up`.

### 1.4 Account Enumeration & Auth Edge Cases
- **Location:** [`src/app/api/auth/[...nextauth]/options.ts`](../src/app/api/auth/[...nextauth]/options.ts) (`authorize`)
- **Risk:** Medium
- **Issues:**
  - Distinct error messages (`"No User found..."`, `"Please verify your account..."`, `"Incorrect Password."`) enable account enumeration.
  - `email: credentials.identifier` is not trimmed or lowercased (while sign-up stores lowercased emails), causing valid mixed-case emails to fail login.
  - `credentials.identifier` and `credentials.password` are not validated before calling `.toLocaleLowerCase()`, and `catch (error) { throw new Error(error); }` can leak raw internal errors.
  - `return user;` passes the full Mongoose document (including `password` hash, `verifyCode`, and `messages`) into the NextAuth callback pipeline.
- **Recommendation:**
  - Return a generic `"Invalid credentials"` error for invalid email/username/password.
  - Validate credentials with Zod and normalize `identifier` (`trim().toLowerCase()`).
  - Return a minimal DTO (`{ _id, username, email, isVerified, isAcceptingMessage }`) from `authorize`.

### 1.5 Missing Security Headers & CSRF Defense-in-Depth
- **Locations:**
  - [`next.config.mjs`](../next.config.mjs)
  - [`src/app/api/accept-messages/route.go`](../src/app/api/accept-messages/route.go)
  - [`src/app/api/delete-message/[messageid]/route.go`](../src/app/api/delete-message/[messageid]/route.go)
- **Risk:** Medium
- **Recommendation:**
  - Configure `headers()` in `next.config.mjs` with `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and a `Content-Security-Policy`.
  - Validate `Origin` / `Referer` headers on state-changing Go API routes (`POST`, `DELETE`) in addition to NextAuth's `SameSite=Lax` cookies.

### 1.6 Unverified Users Can Receive Messages & Username Squatting
- **Locations:**
  - [`src/app/api/send-message/route.go`](../src/app/api/send-message/route.go)
  - [`src/app/api/sign-up/route.go`](../src/app/api/sign-up/route.go)
  - [`src/model/User.ts`](../src/model/User.ts)
- **Risk:** Medium
- **Issues:**
  - `send-message` does not filter `"isVerified": true` when looking up the recipient.
  - Re-registering an unverified email in `sign-up` does not update `username`.
  - MongoDB's `unique: true` index on `username` blocks new registrations for usernames held by unverified accounts with a `500` duplicate-key error, even though `check-username-unique` reports them as available.
- **Recommendation:**
  - Require `isVerified: true` in `send-message`.
  - Clean up expired unverified accounts (e.g., TTL index or cleanup job) or use partial unique indexes (`{ isVerified: true }`), and handle duplicate-key errors cleanly.

### 1.7 Weak Password Policy & Bcrypt 72-Byte Limit
- **Locations:** [`src/schemas/signUpSchema.ts`](../src/schemas/signUpSchema.ts), [`src/app/api/sign-up/route.go`](../src/app/api/sign-up/route.go)
- **Risk:** Low–Medium
- **Issue:** Minimum password length is 6 characters with no maximum length. Go's `x/crypto/bcrypt` returns `bcrypt.ErrPasswordTooLong` (HTTP 500) for passwords over 72 bytes, while Node's `bcryptjs` silently truncates at 72 bytes.
- **Recommendation:** Enforce 8–72 bytes (both client and server) and consider bcrypt cost 12.

---

## 2. Production-Readiness Bugs & Architecture Gaps

### 2.1 Broken `proxy.ts` Dual Export
- **Location:** [`src/proxy.ts`](../src/proxy.ts)
- **Issue:** Exports both `export { default } from 'next-auth/middleware'` and `export async function proxy(...)`. Next.js 16 only supports a single exported proxy function (`default` or named `proxy`).
- **Recommendation:** Remove `export { default } from 'next-auth/middleware';` and keep only the named `proxy` export.

### 2.2 Next.js 16 Async `params` Bug
- **Locations:**
  - [`src/app/u/[username]/page.tsx`](../src/app/u/[username]/page.tsx)
  - [`src/app/(auth)/verify/[username]/page.tsx`](../src/app/(auth)/verify/[username]/page.tsx)
- **Issue:** Both pages access `params.username` synchronously, whereas `params` is a `Promise<{ username: string }>` in Next.js 16.
- **Recommendation:** Type `params: Promise<{ username: string }>` and `const { username } = await params;` in both pages (making `AccountVerifyPage` `async`).

### 2.3 `process.exit(1)` Inside Request Path
- **Location:** [`src/lib/dbConnect.ts`](../src/lib/dbConnect.ts)
- **Issue:** A transient MongoDB connection failure calls `process.exit(1)`, crashing the entire Next.js server. The connection is also not cached on `globalThis` and has no timeout or pool configuration.
- **Recommendation:** Throw the error instead of calling `process.exit(1)`, cache the connection promise on `globalThis`, and configure `serverSelectionTimeoutMS` and `maxPoolSize`.

### 2.4 Embedded `messages` Array Scalability & Empty-Inbox 400 Status
- **Locations:** [`src/model/User.ts`](../src/model/User.ts), [`src/app/api/get-messages/route.go`](../src/app/api/get-messages/route.go)
- **Issues:**
  - Storing all messages inside `User.messages` will hit MongoDB's 16 MB document limit and requires loading and sorting all messages in memory with no pagination.
  - `get-messages` returns HTTP `400 Bad Request` (`"No Message Found"`) when an inbox is empty.
- **Recommendation:**
  - Move messages to a dedicated `messages` collection with an index on `{ recipientId: 1, createdAt: -1 }` and add pagination.
  - Return `200 OK` with `messages: []` when the inbox is empty.

### 2.5 Hardcoded Resend Sandbox Sender
- **Location:** [`src/app/api/sign-up/route.go`](../src/app/api/sign-up/route.go)
- **Issue:** Hardcodes `"from": "onboarding@resend.dev"`, which only delivers to your own Resend account email in production.
- **Recommendation:** Configure a verified custom domain in Resend and read the sender from an environment variable (e.g., `EMAIL_FROM`).

### 2.6 Experimental `goRoutes` & Dead/Duplicated Code
- **Locations:**
  - [`next.config.mjs`](../next.config.mjs) (`experimental: { goRoutes: true }`)
  - [`src/helpers/sendVerificationEmail.ts`](../src/helpers/sendVerificationEmail.ts)
  - [`src/lib/resend.ts`](../src/lib/resend.ts)
  - [`emails/VerificationEmail.tsx`](../emails/VerificationEmail.tsx)
- **Issues:**
  - `experimental.goRoutes` is experimental—verify hosting-platform compatibility before production deployment.
  - Two separate MongoDB drivers (Mongoose + Go `mongo-driver/v2`) are maintained, and Go does not create database indexes.
  - `sendVerificationEmail.ts`, `resend.ts`, `VerificationEmail.tsx`, and the `resend` / `react-email` / `@react-email/components` npm packages are unused because `sign-up/route.go` calls the Resend HTTP API directly.
- **Recommendation:** Ensure MongoDB indexes are explicitly managed at startup/migration, and remove unused email helper files and npm dependencies if Go remains the email sender.

### 2.7 Frontend & Metadata Bugs
- [`src/components/forms/SignUpForm.tsx`](../src/components/forms/SignUpForm.tsx):
  - Redirects to `` `/verify/${username}` `` using the 500ms-debounced `username` state instead of `encodeURIComponent(data.username)`.
  - Appends `username` directly to `/api/check-username-unique?username=${username}` without URL-encoding.
- [`src/components/MessageCard.tsx`](../src/components/MessageCard.tsx):
  - `handleDeleteConfirm` lacks `try/catch`, causing unhandled promise rejections and no error toast on failure.
- [`src/app/(app)/dashboard/page.tsx`](../src/app/(app)/dashboard/page.tsx):
  - Accesses `window.location` directly during render without an SSR guard.
- [`src/app/layout.tsx`](../src/app/layout.tsx):
  - `<AuthProvider>` wraps `<body>` inside `<html>` instead of wrapping `{children}` inside `<body>`.
  - `metadata.keywords` inaccurately claims `"End-to-end encryption"` and `"Encrypted messages"` while messages are stored in plaintext.

### 2.8 Missing Production Operations Essentials
- **Automated Testing & CI/CD:** Add Go unit/handler tests, frontend/API integration tests, and a CI workflow running `next build`, `lint`, `go vet`, and `go test`.
- **Health Check Endpoint:** Add `/api/health` (checking MongoDB connectivity) for load balancers and uptime monitoring.
- **Observability:** Replace `log.Printf` / `console.log` with structured logging (`log/slog` in Go) and integrate error tracking (e.g., Sentry).
- **Dependency & Lockfile Hygiene:** Run `bun pm audit` / `npm audit` and `govulncheck ./...` regularly, and align `.gitignore` with your lockfile strategy (`bun.lock` vs `bun.lockb`).

---

## 3. Suggested Prioritized Action Plan

1. **Immediate (Security & Broken Behavior):**
   - [x] Fix `AuthenticatedUser` SSRF/auth bypass fallback in `src/app/api/internal/api/api.go`
   - [x] Fix dual export in `src/proxy.ts`
   - [x] Fix async `params` in `src/app/u/[username]/page.tsx` and `src/app/(auth)/verify/[username]/page.tsx`
   - [x] Remove `process.exit(1)` and cache connection in `src/lib/dbConnect.ts`
   - [x] Harden `verify-code` (constant-time compare, clear code after use, attempt limit) and `options.ts` (generic errors, lowercased email, minimal user DTO)
2. **Pre-Launch (Abuse Prevention & Reliability):**
   - [x] Add rate limiting on `send-message`, `sign-up`, `verify-code`, and `auth` *(in-memory limiter added; use Redis/WAF for multi-instance deployments)*
   - [x] Add security headers in `next.config.mjs` and `Origin` checks on Go mutation routes
   - [x] Configure `EMAIL_FROM` with a verified Resend domain *(reads `EMAIL_FROM` env var, documented in `.env.sample`)*
   - [x] Require `isVerified: true` in `send-message` and fix unverified username handling
   - [x] Fix frontend bugs (`SignUpForm`, `MessageCard`, `dashboard`, `layout.tsx`)
   - [x] Return `200 OK` with `[]` for empty inbox in `get-messages`
3. **Scale & Operations:**
   - [x] Migrate `messages` to a separate MongoDB collection with pagination and indexes
   - [x] Add `/api/health`, structured logging (`log/slog`), Go unit tests, and GitHub Actions CI/CD
   - [x] Clean up unused Resend/React-Email files and dependencies
