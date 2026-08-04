<div align="center">
  <h1>DevBase</h1>
  <p><strong>Knowledge base and incident tracking for fast-moving software teams.</strong></p>
  <p>
    <a href="#screenshots">Screenshots</a> •
    <a href="#features">Features</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#getting-started">Getting Started</a> •
    <a href="#deployment">Deployment</a> •
    <a href="#contributing">Contributing</a>
  </p>
  <br/>
</div>

DevBase is a multi-tenant team collaboration platform built for small-to-medium engineering teams. It provides a centralized knowledge base for documentation, incident tracking with full audit trails, real-time team chat, role-based access control, and in-app notifications — all behind session-based authentication with optional TOTP two-factor auth.

---

## Screenshots

<div align="center">
  <img src="assets/screenshots/dashboard.png" alt="Dashboard" width="780"/>
  <p><em>Dashboard — open incidents, team stats, and recent activity at a glance.</em></p>
</div>

<div align="center">
  <img src="assets/screenshots/login.png" alt="Login" width="780"/>
  <p><em>Sign in with email and password — with optional TOTP two-factor auth and backup codes.</em></p>
</div>

<div align="center">
  <img src="assets/screenshots/incidents.png" alt="Incidents" width="780"/>
  <p><em>Track production incidents by severity and status, and follow them to resolution.</em></p>
</div>

<div align="center">
  <img src="assets/screenshots/articles.png" alt="Knowledge base" width="780"/>
  <p><em>Write and organize internal documentation in Markdown.</em></p>
</div>

<div align="center">
  <img src="assets/screenshots/team.png" alt="Team" width="780"/>
  <p><em>Invite teammates and manage roles and access.</em></p>
</div>

<div align="center">
  <img src="assets/screenshots/settings.png" alt="Settings" width="780"/>
  <p><em>Manage your account, security (including two-factor auth), and workspace.</em></p>
</div>

<div align="center">
  <img src="assets/screenshots/activitylog.png" alt="Activity log" width="780"/>
  <p><em>An immutable audit trail of every team action.</em></p>
</div>

---

## Features

- **Knowledge Base** — Write and organize internal documentation with Markdown, tagging, categories, and full-text search.
- **Incident Tracking** — Log production bugs, track severity and status, add comments, and follow resolution lifecycles.
- **Team Management** — Invite members via secure token-based links, assign roles (Admin, Team Lead, Developer), and manage team membership.
- **Real-Time Chat** — Organization-wide messaging with @mentions, powered by Socket.io.
- **Activity Logs** — Immutable audit trail of every create, update, delete, and invite action.
- **Notifications** — In-app notifications for comments, @mentions, incident assignments, and status changes.
- **Two-Factor Auth** — Optional TOTP via authenticator app (Google Authenticator, etc.).
- **Role-Based Access Control** — ADMIN, TEAM_LEAD, and DEVELOPER roles with granular permissions.
- **AI Daily Summary** — Optional Groq-powered summary of the day's incidents and activity.

---

## Architecture

### Application Stack

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js 16)                │
│  React 19 • Tailwind CSS 4 • Framer Motion • Socket.io │
└──────────────────┬──────────────────────────────────────┘
                   │ HTTP (credentials: include)
                   ▼
┌─────────────────────────────────────────────────────────┐
│                    Backend (Express 5)                   │
│  Mongoose • Better Auth • Helmet • Socket.io • Resend   │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────┐
│                    MongoDB (Atlas)                       │
│  Users • Organizations • Articles • Incidents • etc.    │
└─────────────────────────────────────────────────────────┘
```

### Folder Hierarchy

```
devbase/
├── .gitignore
├── README.md
│
├── assets/
│   └── screenshots/                # README screenshots (dashboard, login, etc.)
│
├── backend/
│   ├── .env                          # Local environment variables (gitignored)
│   ├── .gitignore
│   ├── package.json
│   ├── socket/
│   │   └── index.js                  # Socket.io server: auth, messaging, rooms
│   └── src/
│       ├── app.js                    # Express app setup, middleware, routes
│       ├── server.js                 # Entry point: DB → Auth → HTTP → Socket
│       ├── auth/
│       │   ├── index.js              # Better Auth configuration (MongoDB adapter)
│       │   └── middleware.js          # requireAuth + authorize middleware
│       ├── config/
│       │   └── database.js           # Mongoose connection
│       ├── controllers/
│       │   ├── activityController.js
│       │   ├── aiController.js
│       │   ├── articleController.js
│       │   ├── authController.js
│       │   ├── dashboardController.js
│       │   ├── incidentController.js
│       │   ├── messageController.js
│       │   ├── notificationController.js
│       │   └── organizationController.js
│       ├── models/
│       │   ├── ActivityLog.js
│       │   ├── Article.js
│       │   ├── Comment.js
│       │   ├── Incident.js
│       │   ├── Invitation.js
│       │   ├── Message.js
│       │   ├── Notification.js
│       │   ├── Organization.js
│       │   └── User.js
│       ├── routes/
│       │   ├── activityRoutes.js
│       │   ├── aiRoutes.js
│       │   ├── articleRoutes.js
│       │   ├── authRoutes.js
│       │   ├── dashboardRoutes.js
│       │   ├── incidentRoutes.js
│       │   ├── messageRoutes.js
│       │   ├── notificationRoutes.js
│       │   └── organizationRoutes.js
│       ├── services/
│       │   └── aiService.js          # Groq AI integration for daily summaries
│       └── utils/
│           ├── activityLogger.js
│           ├── constants.js
│           ├── email.js              # Resend email (verification, password reset, invites)
│           ├── mentions.js           # @mention parsing and resolution
│           ├── notificationHelper.js
│           ├── userTransform.js
│           └── validators.js
│
└── frontend/
    ├── .env.local                    # NEXT_PUBLIC_* variables (gitignored)
    ├── .gitignore
    ├── package.json
    ├── next.config.ts
    ├── middleware.ts                 # No-op (auth handled client-side via UserContext)
    ├── tailwind.config.ts
    ├── types/
    │   └── index.ts                  # Shared TypeScript interfaces
    ├── lib/
    │   ├── api.ts                    # fetchAPI wrapper with credentials: include
    │   ├── auth-client.ts            # Better Auth client configuration
    │   ├── badge-styles.ts
    │   ├── nav-config.tsx
    │   ├── socket.ts                 # Socket.io client singleton
    │   └── utils.ts                  # formatDate, timeAgo, truncate, classNames
    ├── app/
    │   ├── layout.tsx                # Root layout with DM Sans font
    │   ├── globals.css
    │   ├── page.tsx                  # Landing page
    │   ├── (auth)/
    │   │   ├── accept-invite/page.tsx
    │   │   ├── forgot-password/page.tsx
    │   │   ├── login/page.tsx
    │   │   ├── reclaim/page.tsx
    │   │   ├── register/page.tsx     # Registration + workspace setup flow
    │   │   └── reset-password/page.tsx
    │   └── (dashboard)/
    │       ├── layout.tsx            # Dashboard shell: Sidebar + Navbar + Chat
    │       ├── activity/page.tsx
    │       ├── articles/
    │       │   ├── page.tsx
    │       │   ├── [id]/page.tsx     # Server Component (reads cookies)
    │       │   ├── [id]/edit/page.tsx
    │       │   └── create/page.tsx
    │       ├── dashboard/page.tsx
    │       ├── incidents/
    │       │   ├── page.tsx
    │       │   ├── [id]/page.tsx
    │       │   └── create/page.tsx
    │       ├── organization/page.tsx
    │       └── settings/page.tsx
    └── components/
        ├── articles/
        │   └── ArticleActions.tsx
        ├── chat/
        │   ├── ChatPanel.tsx
        │   └── ChatPanelLazy.tsx
        ├── dashboard/
        │   ├── ActivityFeed.tsx
        │   ├── AiSummaryCard.tsx
        │   ├── Greeting.tsx
        │   ├── MobileSidebarSheet.tsx
        │   ├── PulseTiles.tsx
        │   ├── RecentIncidents.tsx
        │   ├── SeverityGradient.tsx
        │   ├── TwoFactorSetupModal.tsx
        │   └── UserContext.tsx        # Session provider + auth gate
        ├── layout/
        │   ├── Footer.tsx
        │   ├── Navbar.tsx
        │   └── Sidebar.tsx
        ├── notifications/
        │   └── NotificationBell.tsx
        └── ui/
            ├── Avatar.tsx
            ├── Badge.tsx
            ├── Button.tsx
            ├── Card.tsx
            ├── EmptyState.tsx
            ├── FilterChip.tsx
            ├── PageHeader.tsx
            ├── Skeleton.tsx
            └── StatCard.tsx
```

### Database Relationships

```mermaid
erDiagram
    User ||--o{ Organization : belongs_to
    Organization ||--o{ User : contains
    Organization ||--o{ Article : has
    Organization ||--o{ Incident : has
    Organization ||--o{ ActivityLog : logs
    Organization ||--o{ Message : contains
    User ||--o{ Article : authors
    User ||--o{ Incident : reports
    User ||--o{ Comment : writes
    User ||--o{ Notification : receives
    User ||--o{ Invitation : invites
    Incident ||--o{ Comment : has
    Organization ||--o{ Invitation : sends
    Organization ||--o{ Notification : scopes

    User {
        ObjectId _id PK
        string betterAuthId UK
        string name
        string email UK
        ObjectId organizationId FK
        string role "ADMIN | TEAM_LEAD | DEVELOPER"
        boolean isActive
        date createdAt
    }

    Organization {
        ObjectId _id PK
        string name
        ObjectId createdBy FK
        ObjectId[] members FK
        date createdAt
    }

    Article {
        ObjectId _id PK
        string title
        string content
        string[] categories
        string[] tags
        ObjectId createdBy FK
        ObjectId organizationId FK
        number views
        date createdAt
    }

    Incident {
        ObjectId _id PK
        string title
        string description
        string severity "LOW | MEDIUM | HIGH | CRITICAL"
        string status "OPEN | INVESTIGATING | FIXED | CLOSED"
        ObjectId createdBy FK
        ObjectId assignedTo FK
        ObjectId organizationId FK
        date createdAt
    }

    Comment {
        ObjectId _id PK
        string content
        ObjectId incidentId FK
        ObjectId createdBy FK
        ObjectId organizationId FK
        date createdAt
    }
```

### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant BA as Better Auth
    participant DB as MongoDB

    U->>F: Enter email + password
    F->>BA: POST /api/auth/sign-in/email
    BA->>DB: Verify credentials
    alt Valid credentials + 2FA disabled
        BA-->>F: Set session cookie
        F->>U: Redirect to /dashboard
    else Valid credentials + 2FA required
        BA-->>F: twoFactorRedirect flag
        F->>U: Show TOTP input
        U->>F: Enter 6-digit code
        F->>BA: POST /api/auth/two-factor/verify-totp
        BA->>DB: Verify TOTP
        BA-->>F: Set session cookie
        F->>U: Redirect to /dashboard
    else Email not verified
        BA-->>F: EMAIL_NOT_VERIFIED
        F->>U: Show verification prompt
    else User not found (legacy migration)
        F->>B: POST /api/auth/migrate
        B->>BA: signUpEmail
        B->>BA: signIn.email
        BA-->>F: Set session cookie
        F->>U: Redirect to /dashboard
    end
```

### Session Validation

```mermaid
sequenceDiagram
    participant F as Frontend
    participant M as Middleware (requireAuth)
    participant BA as Better Auth
    participant DB as MongoDB
    participant C as Controller

    F->>M: Request with session cookie
    M->>BA: getSession({ headers })
    BA->>DB: Lookup session
    alt Session valid
        BA-->>M: Session + User
        M->>DB: Find Mongoose user by betterAuthId
        M->>M: Set req.userId, req.organizationId, req.userRole
        M->>M: Validate org still exists
        M->>C: next()
        C-->>F: Response
    else Invalid / expired
        M-->>F: 401 Unauthorized
        F->>U: Redirect to /login
    end
```

### Registration Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant BA as Better Auth
    participant B as Backend
    participant DB as MongoDB

    U->>F: Fill registration form
    F->>BA: POST /api/auth/sign-up/email
    BA->>DB: Create user (unverified)
    BA->>B: sendVerificationEmail (via Better Auth callback)
    B->>U: Email with verification link
    BA-->>F: Success (no session)
    F->>U: "Check your email"
    U->>F: Click verification link
    F->>F: Parse ?setup=true from URL
    F->>B: GET /api/auth/me (session now valid)
    B-->>F: User data (no org)
    F->>U: Show workspace setup form
    U->>F: Enter organization name
    F->>B: POST /api/organization/setup
    B->>DB: Create Organization + User (role: ADMIN)
    B-->>F: { organization: { id, name } }
    F->>U: Redirect to /dashboard
```

### Protected Request Lifecycle

```mermaid
sequenceDiagram
    participant F as Frontend
    participant RL as Rate Limiter
    participant H as Helmet
    participant A as requireAuth
    participant BA as Better Auth
    participant C as Controller
    participant DB as MongoDB

    F->>RL: Request with cookie
    RL->>RL: Check rate (200/15min global, 100/15min auth)
    RL->>H: Headers (CSP, HSTS, etc.)
    H->>A: Cookie + path
    A->>BA: getSession(headers)
    BA->>DB: Validate session
    BA-->>A: Session
    A->>DB: Fetch Mongoose user
    A->>DB: Verify org exists
    A->>C: next() with req.userId, req.organizationId, req.userRole
    C->>DB: Query (filtered by organizationId)
    DB-->>C: Results
    C-->>F: JSON response
```

### Deployment Pipeline

```mermaid
flowchart LR
    subgraph Development
        A[Code commit] --> B[Git push]
    end

    subgraph CI
        B --> C[Install deps]
        C --> D[Lint]
        C --> E[Build]
    end

    subgraph Frontend Deploy
        E --> F[Deploy to Vercel]
        F --> G[Set env vars on Vercel]
    end

    subgraph Backend Deploy
        H[Deploy to Railway/Fly.io] --> I[Set env vars]
    end

    subgraph Database
        J[MongoDB Atlas]
    end

    G --> K[Production]
    I --> K
    J --> K
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB Atlas URI (or local MongoDB)
- A Resend API key (for email)
- A Groq API key (optional, for AI summaries)

### Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5650
BACKEND_URL=http://localhost:5650
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/devbase
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
RESEND_API_KEY=re_xxxxx
RESEND_FROM=onboarding@resend.dev
AI_API_KEY=gsk_xxxxx
AI_MODEL=llama-3.1-8b-instant
```

Start:

```bash
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5650/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5650
```

Start:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## API Overview

All API routes are prefixed with `/api`. Protected routes require a valid Better Auth session cookie.

| Group | Endpoint | Method | Auth | Description |
|---|---|---|---|---|
| **Auth** | `/auth/me` | GET | ✓ | Current user profile |
| | `/auth/migrate` | POST | ✓ | Migrate legacy user to Better Auth |
| | `/auth/forgot-password` | POST | — | Send password reset email |
| | `/auth/delete-user` | POST | ✓ | Delete account |
| | `/auth/logout` | POST | — | Revoke session + clear cookies |
| **Articles** | `/articles` | GET | ✓ | List with pagination + search |
| | `/articles` | POST | ✓ | Create |
| | `/articles/:id` | GET | ✓ | Get by ID |
| | `/articles/:id` | PATCH | ✓ | Update (author, admin, or team lead) |
| | `/articles/:id` | DELETE | ✓ | Delete (admin or team lead) |
| **Incidents** | `/incidents` | GET | ✓ | List with pagination + filters |
| | `/incidents` | POST | ✓ | Create |
| | `/incidents/:id` | GET | ✓ | Get with comments |
| | `/incidents/:id` | PATCH | ✓ | Update (author, admin, or team lead) |
| | `/incidents/:id/status` | PATCH | ✓ | Update status only |
| | `/incidents/:id` | DELETE | ✓ | Delete (admin or team lead) |
| | `/incidents/:id/comments` | POST | ✓ | Add comment |
| **Organization** | `/organization/team` | GET | ✓ | List team members |
| | `/organization/setup` | POST | ✓ | Create organization |
| | `/organization/invite` | POST | ✓ | Send invite (admin/team lead) |
| | `/organization/invite/check` | POST | — | Validate invite token |
| | `/organization/invite/accept` | POST | — | Accept invite (new user) |
| | `/organization/invite/accept-existing` | POST | ✓ | Accept invite (existing user) |
| | `/organization/invite/transfer` | POST | — | Transfer org membership |
| | `/organization/team/:userId` | DELETE | ✓ | Remove member (admin) |
| | `/organization/rejoin` | POST | ✓ | Rejoin previous org |
| | `/organization/rename` | PATCH | ✓ | Rename (admin) |
| | `/organization/leave` | POST | ✓ | Leave org |
| | `/organization` | DELETE | ✓ | Delete org (admin) |
| **Dashboard** | `/dashboard-stats` | GET | ✓ | Aggregate stats + recent incidents |
| **Activities** | `/activities` | GET | ✓ | Paginated activity log |
| **Notifications** | `/notifications` | GET | ✓ | List notifications |
| | `/notifications/unread-count` | GET | ✓ | Unread count |
| | `/notifications/:id/read` | PATCH | ✓ | Mark as read |
| | `/notifications/read-all` | PATCH | ✓ | Mark all as read |
| **Messages** | `/messages` | GET | ✓ | Chat history with pagination |
| **AI** | `/ai/daily-summary` | GET | ✓ | AI-generated daily summary |

### Socket.io Events

| Event | Direction | Description |
|---|---|---|
| `message:send` | Client → Server | Send chat message |
| `message:new` | Server → Client | New message broadcast |
| `comment:new` | Server → Client | New comment on incident |
| `incident:updated` | Server → Client | Status/assignment change |
| `notification` | Server → Client | New notification |

---

## Permission Model

| Action | DEVELOPER | TEAM_LEAD | ADMIN |
|---|---|---|---|
| Create articles/incidents | ✓ | ✓ | ✓ |
| Comment on incidents | ✓ | ✓ | ✓ |
| View all resources | ✓ | ✓ | ✓ |
| Edit own articles/incidents | ✓ | ✓ | ✓ |
| Edit any article/incident | — | ✓ | ✓ |
| Send invitations | — | ✓ | ✓ |
| Delete articles/incidents | — | ✓ | ✓ |
| Remove team members | — | — | ✓ |
| Rename/delete organization | — | — | ✓ |

---

## Database Models

### User
| Field | Type | Notes |
|---|---|---|
| `betterAuthId` | String | Unique, sparse. Links to Better Auth user |
| `name` | String | Required |
| `email` | String | Required, unique, lowercase |
| `organizationId` | ObjectId | Ref → Organization. Nullable (removed users) |
| `role` | String | `ADMIN` / `TEAM_LEAD` / `DEVELOPER` |
| `isActive` | Boolean | `false` for soft-deleted accounts |

### Organization
| Field | Type | Notes |
|---|---|---|
| `name` | String | Required |
| `createdBy` | ObjectId | Ref → User |
| `members` | [ObjectId] | Ref → User |

### Article
| Field | Type | Notes |
|---|---|---|
| `title` | String | Required |
| `content` | String | Required (Markdown) |
| `categories` | [String] | For filtering |
| `tags` | [String] | For search |
| `createdBy` | ObjectId | Ref → User |
| `organizationId` | ObjectId | Ref → Organization |
| `views` | Number | Auto-incremented |

Text index on: `title`, `content`, `tags`, `category`, `categories`.

### Incident
| Field | Type | Notes |
|---|---|---|
| `title` | String | Required |
| `description` | String | Required |
| `severity` | String | `LOW` / `MEDIUM` / `HIGH` / `CRITICAL` |
| `status` | String | `OPEN` / `INVESTIGATING` / `FIXED` / `CLOSED` |
| `rootCause` | String | Nullable |
| `resolutionSteps` | String | Nullable |
| `createdBy` | ObjectId | Ref → User |
| `assignedTo` | ObjectId | Ref → User. Nullable |
| `organizationId` | ObjectId | Ref → Organization |

### Comment
| Field | Type | Notes |
|---|---|---|
| `content` | String | Required |
| `incidentId` | ObjectId | Ref → Incident |
| `createdBy` | ObjectId | Ref → User |
| `organizationId` | ObjectId | Ref → Organization |

### ActivityLog
| Field | Type | Notes |
|---|---|---|
| `action` | String | `CREATE` / `UPDATE` / `DELETE` / `INVITE` / etc. |
| `resourceType` | String | `USER` / `ARTICLE` / `INCIDENT` / `COMMENT` / etc. |
| `resourceId` | ObjectId | Nullable (deleted resources) |
| `userId` | ObjectId | Ref → User |
| `organizationId` | ObjectId | Ref → Organization |
| `details` | Mixed | Flexible metadata per action |

---

## Deployment

### Frontend (Vercel)

```bash
cd frontend
npm run build
npm run start
```

Set environment variables in Vercel dashboard:
- `NEXT_PUBLIC_API_URL` — production backend URL
- `NEXT_PUBLIC_SOCKET_URL` — production socket URL

### Backend (Railway / Fly.io / any Node.js host)

```bash
cd backend
npm start
```

Required environment variables:
- `MONGODB_URI`
- `FRONTEND_URL`
- `BACKEND_URL`
- `RESEND_API_KEY`
- `NODE_ENV=production`

### Database (MongoDB Atlas)

1. Create a cluster on [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Whitelist your server IP
3. Copy the connection string to `MONGODB_URI`
4. Mongoose creates collections automatically

---

## Security

- **Authentication**: Better Auth session tokens stored in HTTP-only, `secure`, `sameSite` cookies.
- **Two-Factor Auth**: TOTP via authenticator app (Google Authenticator).
- **Security Headers**: Helmet.js provides CSP, HSTS, X-Frame-Options, and more.
- **Rate Limiting**: 200 requests/15min globally, 100 requests/15min on auth endpoints.
- **Input Validation**: Body size limited to 1MB.
- **Invitation Tokens**: Raw 32-byte tokens, SHA-256 hashed in DB, expire after 7 days.
- **Multi-Tenancy**: Every query filtered by `organizationId`.
- **Error Handling**: Production mode hides stack traces.
- **Password Policy**: Minimum 8 characters, uppercase, lowercase, number, special character.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | Next.js 16 (App Router) |
| UI Library | React 19 |
| Styling | Tailwind CSS 4 |
| Animation | Framer Motion |
| Backend | Express 5 |
| Database | MongoDB + Mongoose 9 |
| Auth | Better Auth (session-based) |
| Real-Time | Socket.io 4 |
| Email | Resend |
| AI | Groq (Llama 3.1) |

---

## License

ISC
