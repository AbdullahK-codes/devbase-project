# Contributing to DevBase

Welcome to DevBase. This guide will bring you up to speed on the codebase, architecture, development workflows, and operational patterns so you can be productive on day one.

---

## Table of Contents

1. [How the Application Works](#how-the-application-works)
2. [Where Each Feature Lives](#where-each-feature-lives)
3. [How Authentication Works](#how-authentication-works)
4. [How Data Flows](#how-data-flows)
5. [How to Add New Routes](#how-to-add-new-routes)
6. [How to Add New Database Tables](#how-to-add-new-database-tables)
7. [How to Deploy](#how-to-deploy)
8. [How to Debug](#how-to-debug)
9. [How to Test](#how-to-test)
10. [Code Conventions](#code-conventions)

---

## How the Application Works

DevBase is a multi-tenant SaaS application split into two processes:

- **Frontend** (`frontend/`) — Next.js 16 App Router, React 19, Tailwind CSS 4. Runs in the browser and on the server (Server Components).
- **Backend** (`backend/`) — Express 5 REST API with MongoDB (Mongoose 9), Better Auth for session-based authentication, Socket.io for real-time messaging.

A user signs up, creates an organization (workspace), and invites teammates. Inside the workspace, they can write documentation articles, track production incidents with comments, chat with the team in real time, and view an audit trail of all activity. Every resource is scoped to an organization — users never see data from other workspaces.

---

## Where Each Feature Lives

### Authentication & User Session

| Concern | Location |
|---|---|
| Better Auth configuration | `backend/src/auth/index.js` |
| Session middleware (`requireAuth`, `authorize`) | `backend/src/auth/middleware.js` |
| Custom auth routes (`/me`, `/logout`, `/migrate`) | `backend/src/routes/authRoutes.js` |
| Auth controllers | `backend/src/controllers/authController.js` |
| Better Auth client (frontend) | `frontend/lib/auth-client.ts` |
| Session provider + auth gate | `frontend/components/dashboard/UserContext.tsx` |
| Login page | `frontend/app/(auth)/login/page.tsx` |
| Registration + workspace setup | `frontend/app/(auth)/register/page.tsx` |

### Articles (Knowledge Base)

| Concern | Location |
|---|---|
| Routes | `backend/src/routes/articleRoutes.js` |
| Controller | `backend/src/controllers/articleController.js` |
| Mongoose model | `backend/src/models/Article.js` |
| Frontend list page | `frontend/app/(dashboard)/articles/page.tsx` |
| Frontend detail page (Server Component) | `frontend/app/(dashboard)/articles/[id]/page.tsx` |
| Frontend edit page | `frontend/app/(dashboard)/articles/[id]/edit/page.tsx` |
| Frontend create page | `frontend/app/(dashboard)/articles/create/page.tsx` |
| Article actions (delete) | `frontend/components/articles/ArticleActions.tsx` |

### Incidents

| Concern | Location |
|---|---|
| Routes | `backend/src/routes/incidentRoutes.js` |
| Controller | `backend/src/controllers/incidentController.js` |
| Mongoose model | `backend/src/models/Incident.js` |
| Comments model | `backend/src/models/Comment.js` |
| Frontend list + filters | `frontend/app/(dashboard)/incidents/page.tsx` |
| Frontend detail + comments | `frontend/app/(dashboard)/incidents/[id]/page.tsx` |
| Frontend create | `frontend/app/(dashboard)/incidents/create/page.tsx` |

### Organization / Team

| Concern | Location |
|---|---|
| Routes | `backend/src/routes/organizationRoutes.js` |
| Controller | `backend/src/controllers/organizationController.js` |
| Mongoose model | `backend/src/models/Organization.js` |
| Invitation model | `backend/src/models/Invitation.js` |
| Frontend page | `frontend/app/(dashboard)/organization/page.tsx` |
| Accept invite | `frontend/app/(auth)/accept-invite/page.tsx` |
| Reclaim (rejoin) | `frontend/app/(auth)/reclaim/page.tsx` |

### Real-Time Chat

| Concern | Location |
|---|---|
| Socket.io server | `backend/socket/index.js` |
| Message model | `backend/src/models/Message.js` |
| Message routes (history) | `backend/src/routes/messageRoutes.js` |
| Socket.io client | `frontend/lib/socket.ts` |
| Chat UI | `frontend/components/chat/ChatPanel.tsx` |

### Notifications

| Concern | Location |
|---|---|
| Routes | `backend/src/routes/notificationRoutes.js` |
| Controller | `backend/src/controllers/notificationController.js` |
| Model | `backend/src/models/Notification.js` |
| Helper (create notifications) | `backend/src/utils/notificationHelper.js` |
| Frontend bell + list | `frontend/components/notifications/NotificationBell.tsx` |

### Activity Logs

| Concern | Location |
|---|---|
| Routes | `backend/src/routes/activityRoutes.js` |
| Controller | `backend/src/controllers/activityController.js` |
| Model | `backend/src/models/ActivityLog.js` |
| Logger utility | `backend/src/utils/activityLogger.js` |
| Frontend page | `frontend/app/(dashboard)/activity/page.tsx` |

### Dashboard

| Concern | Location |
|---|---|
| Routes | `backend/src/routes/dashboardRoutes.js` |
| Controller | `backend/src/controllers/dashboardController.js` |
| Frontend page | `frontend/app/(dashboard)/dashboard/page.tsx` |
| Stats tiles | `frontend/components/dashboard/PulseTiles.tsx` |
| Recent incidents | `frontend/components/dashboard/RecentIncidents.tsx` |
| AI summary card | `frontend/components/dashboard/AiSummaryCard.tsx` |
| Greeting | `frontend/components/dashboard/Greeting.tsx` |

### AI Daily Summary

| Concern | Location |
|---|---|
| Routes | `backend/src/routes/aiRoutes.js` |
| Controller | `backend/src/controllers/aiController.js` |
| Service (Groq API) | `backend/src/services/aiService.js` |

---

## How Authentication Works

### Better Auth (Session-Based)

DevBase uses [Better Auth](https://better-auth.vercel.app) for authentication. It is **not** JWT-based. Sessions are stored in MongoDB and referenced by an HTTP-only cookie named `better-auth.session_token`.

1. **Sign-up**: Better Auth creates a user in its own `user` collection. An email verification link is sent via Resend.
2. **Verify**: Clicking the link marks the user's email as verified and creates a session.
3. **2FA (optional)**: If enabled, users must enter a TOTP code from their authenticator app after password authentication.
4. **Session**: The session cookie is sent automatically with every fetch request (via `credentials: "include"`).
5. **Middleware**: The `requireAuth` middleware in `backend/src/auth/middleware.js` calls `auth.api.getSession({ headers })`, looks up the corresponding Mongoose user by `betterAuthId`, and sets `req.userId`, `req.organizationId`, and `req.userRole`.

### Auth Guard (Frontend)

The dashboard layout at `frontend/app/(dashboard)/layout.tsx` wraps all dashboard routes in a `<UserProvider>`. On mount, `UserContext.tsx` fetches `GET /api/auth/me`. If the response is 401, the user is redirected to `/login`. If the user has no `organizationId`, they're redirected to `/register?setup=true` to create or rejoin a workspace.

### Legacy Migration

Users who existed before Better Auth was introduced can migrate by signing in: the `LoginForm` catches `User not found` errors and calls `POST /api/auth/migrate` to create a Better Auth user from the existing Mongoose user document.

---

## How Data Flows

### Read Path (Fetching Incidents)

```
Component (useState + useEffect)
  → fetchAPI("/incidents?page=1&limit=20")
    → GET http://localhost:5650/api/incidents
      → express-rate-limit check
      → helmet headers applied
      → cors check
      → requireAuth middleware
        → Better Auth getSession(headers)
        → Mongoose User.findOne({ betterAuthId })
        → req.userId, req.organizationId set
      → getIncidents controller
        → Incident.find({ organizationId }).populate("createdBy")
        → res.json({ incidents, pagination })
    ← JSON response
  → setIncidents(data.incidents)
  → React re-renders
```

### Write Path (Creating an Incident)

```
User submits form
  → fetchAPI("/incidents", { method: "POST", body: ... })
    → POST /api/incidents
      → requireAuth → set req.userId
      → createIncident controller
        → Incident.create({ organizationId, createdBy, ... })
        → logActivity({ action: "CREATE", resourceType: "INCIDENT" })
        → res.status(201).json({ incident })
    ← Created incident
  → router.push("/incidents")
```

### Real-Time Path (Sending a Chat Message)

```
User types message + hits send
  → socket.emit("message:send", { content, receiverId? })
    → Socket.io server authenticates via handshake cookie
    → rateLimit check (10 messages per 10 seconds)
    → XSS sanitization on content
    → Message.create({ sender, content, organizationId })
    → io.to(orgRoom).emit("message:new", populatedMessage)
  ← All org members receive live update
```

---

## How to Add New Routes

### Backend

1. **Create the controller** in `backend/src/controllers/`:

```javascript
const getWidgets = async (req, res) => {
  try {
    const widgets = await Widget.find({ organizationId: req.organizationId });
    return res.status(200).json({ widgets });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

module.exports = { getWidgets };
```

2. **Create the route file** in `backend/src/routes/`:

```javascript
const express = require("express");
const { requireAuth, authorize } = require("../auth/middleware");
const { getWidgets } = require("../controllers/widgetController");

const router = express.Router();

router.get("/", requireAuth, getWidgets);

module.exports = router;
```

3. **Register the route** in `backend/src/app.js`:

```javascript
const widgetRoutes = require("./routes/widgetRoutes");
// ...
app.use("/api/widgets", widgetRoutes);
```

4. **Add the model** if needed (see [Adding Database Tables](#how-to-add-new-database-tables)).

### Frontend

1. **Create a page** under the appropriate route group in `frontend/app/`:

```tsx
// frontend/app/(dashboard)/widgets/page.tsx
"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";

export default function WidgetsPage() {
  const [widgets, setWidgets] = useState([]);

  useEffect(() => {
    fetchAPI("/widgets").then((data) => setWidgets(data.widgets));
  }, []);

  return <div>{/* render widgets */}</div>;
}
```

2. **Add a sidebar link** in `frontend/components/layout/Sidebar.tsx` (or update `frontend/lib/nav-config.tsx`).

---

## How to Add New Database Tables

1. **Create the Mongoose schema** in `backend/src/models/`:

```javascript
const mongoose = require("mongoose");

const widgetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    // Always scope resources to an organization
  },
  { timestamps: true },
);

module.exports = mongoose.model("Widget", widgetSchema);
```

2. **Mongoose creates the collection automatically** on first use. No migration script needed.

3. **Add TypeScript interface** in `frontend/types/index.ts`:

```typescript
export interface Widget {
  _id: string;
  name: string;
  organizationId: string;
  createdAt: string;
}
```

4. **Ensure all queries filter by `organizationId`** for multi-tenancy:

```javascript
const widgets = await Widget.find({ organizationId: req.organizationId });
```

---

## How to Deploy

### Frontend (Vercel)

```bash
cd frontend
npm run build
```

1. Connect your GitHub repo to [Vercel](https://vercel.com).
2. Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SOCKET_URL` in the Vercel dashboard.
3. Deploy. Vercel detects Next.js and configures build settings automatically.

### Backend (Railway / Fly.io)

```bash
cd backend
npm start
```

Required environment variables:

| Variable | Example |
|---|---|
| `MONGODB_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/db` |
| `FRONTEND_URL` | `https://your-frontend.vercel.app` |
| `BACKEND_URL` | `https://your-backend.railway.app` |
| `RESEND_API_KEY` | `re_...` |
| `NODE_ENV` | `production` |
| `AI_API_KEY` | `gsk_...` (optional) |

### Database (MongoDB Atlas)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Network Access**, add your server's IP (or `0.0.0.0/0` for wide access).
3. Under **Database Access**, create a user with a strong password.
4. Copy the connection string and set `MONGODB_URI`.

---

## How to Debug

### Backend

- **Server logs**: All errors are printed to stdout via `console.error`. Run with `npm run dev` (nodemon auto-restarts on file changes).
- **Auth issues**: Check the Better Auth session cookie in browser DevTools → Application → Cookies.
- **MongoDB queries**: Add `.explain()` to debug indexes, or set Mongoose debug mode by adding `mongoose.set("debug", true)` in `database.js`.
- **Rate limiting**: Check if you're hitting the 200 req/15min limit. The `RateLimit-*` headers are included in responses.

### Frontend

- **React DevTools**: Profile component re-renders, inspect state.
- **Network tab**: All API calls go through `fetchAPI` in `frontend/lib/api.ts`. Look for failing requests, check the cookie being sent.
- **Socket.io**: Open the Console tab; socket events are logged by Socket.io's debug mode. Set `localStorage.debug = "socket.io-client:*"` in the browser console.
- **Auth state**: The `UserContext` exposes `user`, `isLoading`, `error`, and `errorStatus`. Add `console.log` or use React DevTools to inspect.

### Common Issues

| Symptom | Likely Cause |
|---|---|
| 401 on every request | Session expired. Clear cookies and re-login. |
| CORS error | `FRONTEND_URL` in backend `.env` doesn't match the frontend origin. |
| Socket.io won't connect | The cookie must be present. Ensure `withCredentials: true` and `transports: ["websocket", "polling"]`. |
| "Organization not found" | The org was deleted. The middleware auto-clears stale references. |
| Email not sending | Check `RESEND_API_KEY`. In development, verification URLs are logged to the terminal. |

---

## How to Test

There is currently no test suite. Here's how to manually verify changes:

1. **Start both servers** — backend on `:5650`, frontend on `:3000`.
2. **Register a new user** at `/register` — this creates a user and an organization.
3. **Verify the email** — check the backend terminal for the verification link. Click it.
4. **Set up the workspace** — name it and submit.
5. **Test the feature** you changed.
6. **Check the Network tab** for request/response payloads and status codes.
7. **Check the backend terminal** for any logged errors.

To write automated tests, create a `__tests__` directory and use:

- **Backend**: [Jest](https://jestjs.io/) + [Supertest](https://github.com/ladjs/supertest) for API integration tests.
- **Frontend**: [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/react) for component tests.

---

## Code Conventions

### Backend

- **File structure**: One controller file per resource. One route file per resource. Keep business logic in controllers.
- **Error format**: All errors return `{ message: "description" }`.
- **Async handlers**: Use `try/catch` in every controller. Return early with proper status codes.
- **Middleware**: Use `requireAuth` for protected routes. Use `authorize("ADMIN", "TEAM_LEAD")` for role-gated routes.
- **Queries**: Always filter by `organizationId`. Never expose data across org boundaries.
- **Activity logging**: Call `logActivity()` after every state-changing operation.

### Frontend

- **Server Components by default** — use `"use client"` only when you need hooks, event handlers, or browser APIs.
- **API calls**: Always use `fetchAPI()` from `frontend/lib/api.ts` (it sets `credentials: "include"` and `Content-Type`).
- **Auth-gated pages**: Place inside `(dashboard)/` route group. The layout handles redirects.
- **Auth-free pages**: Place inside `(auth)/` route group.
- **UI components**: Use the shared components in `frontend/components/ui/`. Build new ones if needed.
- **Types**: Define shared TypeScript interfaces in `frontend/types/index.ts`.
- **Styling**: Tailwind CSS 4 utility classes. Use the `ring-1 ring-inset ring-zinc-200` pattern for card borders.
