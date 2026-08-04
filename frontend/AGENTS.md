<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Session Summary (2026-08-05)

### Added
- **TOTP 2FA (frontend-only)**: Better Auth two-factor plugin was already configured backend-side (`backend/src/auth/index.js`), so all 2FA work is client-side.
  - `components/dashboard/TwoFactorSetupModal.tsx` — enable wizard (password → QR/secret + backup codes → 6-digit verify) and disable flow with password.
  - Security tab in `app/(dashboard)/settings/page.tsx` with enable/disable buttons; removed the old 2FA badge from the Workspace card.
  - `app/(auth)/login/page.tsx` — TOTP and backup-code (`XXXXX-XXXXX`) login support.
  - Added `qrcode.react` dependency.
- **2FA detection**: Better Auth 1.6.14 does NOT return a `TWO_FACTOR_REQUIRED` error code. The real signal is `data.twoFactorRedirect` on the sign-in response (guarded with `"twoFactorRedirect" in data` for TS). The OLD code checked the error code — that was a latent bug, now fixed.

### Bugs Fixed
- **Org page showed old name after profile edit**: settings saves via Better Auth's `POST /auth/update-user`, which only updates the Better Auth `user` record — but `/organization/team` reads the Mongoose `users` record, so the org page kept the stale name. Fixed backend-side in `backend/src/auth/index.js` with a `databaseHooks.user.update.after` hook that syncs `name` to the Mongoose user by `betterAuthId`. Backfilled existing stale rows with `backend/src/scripts/sync-user-names.js` (one-off, needs a live DB connection).
- **"Load failed" when disabling 2FA** — root cause was the auth rate limiter (429). `UserContext.tsx` polls `/auth/me` every 30s = 30 req/15min, which alone exceeded the old auth budget of 20.
  - `backend/src/app.js`: global `/api` limiter 100 → 200 per 15min; `/api/auth` limiter 20 → 100 per 15min. (Restarting the backend only clears the in-memory counters — the raised limits are the real fix.)
  - `UserContext.tsx`: `/auth/me` poll interval 30s → 60s.
  - `TwoFactorSetupModal.tsx`: network-level failures (fetch `TypeError`/`Load failed`) now retry once after 800ms, then show a friendly "Could not reach the server" message instead of a raw error.
- **Login flash / RSC "Failed to fetch RSC payload … Falling back to browser navigation"** — `router.push` across route groups `(auth)` → `(dashboard)` is broken in Next 16 (see 06-12 notes). Diagnosed but NOT yet fixed; candidate fix is `window.location.href` on the login/register/reclaim pages.
- **Dashboard scroll position**: navigating via sidebar links kept the old scroll offset because content scrolls in an inner `div`, not the window. Added a `usePathname` effect in `app/(dashboard)/layout.tsx` that scrolls the container to top on route change.

### Changed
- **Dashboard cards**: `PulseTiles.tsx` hint "Active this organization" → "Active in this organization". `SeverityGradient.tsx` no longer uses a rainbow gradient — now a neutral zinc bar showing the critical share.

### Docs Cleanup
- Deleted `backend/BACKEND_SETUP.md`, `frontend/frontend_workflow.md`, `frontend/README.md` (all stale JWT-era specs). `BACKEND_ARCHITECTURE.md` and `frontend/project_description.md` also removed.
- Updated root `README.md` + `CONTRIBUTING.md` to reflect new rate limits (200/100 per 15min), `twoFactorRedirect` signal, and current file tree.
- Added a **Screenshots** gallery to root `README.md` (images live in `assets/screenshots/`, referenced via relative links).

### Current State
- Build passes (`npm run build` succeeds)
- Rate limits raised, disable-2FA works after backend restart

### Remaining
- Login/register/reclaim navigation fix (use `window.location.href` instead of `router.push`)
- `UserContext` retry hardening on non-401 errors
- "Regenerate backup codes" button (`authClient.twoFactor.generateBackupCodes({ password })`) — backup codes were exposed in chat, treat as compromised

---

## Session Summary (2026-06-12)

### Bugs Fixed
- **Redirect loop fix**: `(dashboard)/layout.tsx:36-47` — replaced `router.push` with `window.location.href` for auth-gate and org-gate redirects. Client-side RSC navigation (`router.push`) was causing a loop: `/dashboard` → `/register?setup=true` → `/dashboard`. Hard navigation breaks the cycle.
- **Email verification redirect**: `register/page.tsx:88` — changed `callbackURL` from relative (`/register?setup=true`) to absolute (`${window.location.origin}/register?setup=true`) so Better Auth's email verification redirect goes to the frontend, not the backend.
- **Setup page email fetch**: `register/page.tsx:24-38` — added API call to `/auth/me` on mount in setup mode to populate `verifiedEmail` after redirect from email verification.
- **Backend catch-all**: `app.js` — added middleware that redirects non-API GET requests to frontend (safety net for BA redirects). Changed `app.get("*")` to `app.use()` (bare `*` unsupported in newer `path-to-regexp`).
- **`middleware.ts`**: No-op with empty `matcher: []`, deprecated in Next.js 16 — left as-is.
- **Build fixes**: Fixed JSX syntax errors in `activity/page.tsx`, added `Suspense` boundary in `reclaim/page.tsx`, removed unused imports.
- **UserContext**: Exposed `errorStatus` field; cookie clearing only on 401 errors (reverted from ALL errors).

### Key Decision
- **Hard navigation for auth/org gates**: `window.location.href` instead of `router.push` in `DashboardShell`. Full page navigation is reliable; RSC navigation was broken in Next.js 16 for route group transitions (`(dashboard)` → `(auth)`).

### Current State
- Build passes (`npm run build` succeeds)
- Login works (session cookie set, `/auth/me` returns user data)
- Redirect loop should be broken by hard navigation
- If dev server shows memory threshold warnings, restart manually to clear

### Remaining
- Test the full login → dashboard → setup flow end-to-end
- If setup org form submission fails, investigate the POST `/organization/setup` endpoint
