<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Session Summary (2026-06-12)

### Bugs Fixed
- **Redirect loop fix**: `(dashboard)/layout.tsx:26-38` — replaced `router.push` with `window.location.href` for auth-gate and org-gate redirects. Client-side RSC navigation (`router.push`) was causing a loop: `/dashboard` → `/register?setup=true` → `/dashboard`. Hard navigation breaks the cycle.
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
