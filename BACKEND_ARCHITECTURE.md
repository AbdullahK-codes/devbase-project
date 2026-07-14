# Backend Architecture - DevBase

**Project:** DevBase - Team Collaboration & Workspace Management Platform  
**Stack:** Node.js + Express.js + MongoDB + Mongoose + Better Auth  
**Last Updated:** June 5, 2026

---

## 📋 Table of Contents

1. [System Overview](#system-overview)
2. [Project Structure](#project-structure)
3. [Database Models](#database-models)
4. [API Routes & Controllers](#api-routes--controllers)
5. [Authentication & Authorization](#authentication--authorization)
6. [Key Features](#key-features)
7. [Data Flow](#data-flow)
8. [Security Considerations](#security-considerations)

---

## 🏗️ System Overview

**DevBase** is a multi-tenant SaaS platform where:

- Users can create organizations and invite team members
- Organizations have role-based access control (ADMIN, TEAM_LEAD, DEVELOPER)
- Users can manage Articles, Incidents, Comments, and track Activity Logs
- Invitations use token-based secure links with SHA-256 hashing
- Removed team members are immediately locked out from all workspaces

### Core Principles

- **Multi-Tenancy:** Every resource belongs to an `organizationId`
- **Role-Based Access:** ADMIN > TEAM_LEAD > DEVELOPER
- **Audit Trail:** All actions logged in ActivityLog collection
- **Authentication:** Better Auth (session-based auth with MongoDB adapter)
- **TOTP Multi-Factor Authentication:** Authenticator app (Google Authenticator) enforced at login
- **Real-Time Communication:** Socket.io for live chat, live comments, and push notifications
- **Orphaned Account Recovery:** Removed users can rejoin via new invites (upsert pattern)

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── app.js                          # Express app setup & route registration
│   ├── server.js                       # Entry point, connects to DB & starts server
│   ├── config/
│   │   └── database.js                 # MongoDB connection setup
│   ├── models/                         # Mongoose schemas
│   │   ├── User.js
│   │   ├── Organization.js
│   │   ├── Article.js
│   │   ├── Incident.js
│   │   ├── Comment.js
│   │   ├── ActivityLog.js
│   │   ├── Invitation.js
│   │   ├── Notification.js             # In-app notifications
│   │   └── Message.js                  # Team chat messages
│   ├── auth/                           # Better Auth config
│   │   ├── index.js                    # Better Auth (plugins, callbacks, MongoDB adapter)
│   │   └── middleware.js               # requireAuth + authorize middleware
│   ├── controllers/                    # Business logic
│   │   ├── authController.js
│   │   ├── articleController.js
│   │   ├── incidentController.js
│   │   ├── organizationController.js
│   │   ├── dashboardController.js
│   │   ├── activityController.js
│   │   ├── notificationController.js   # Notification CRUD
│   │   └── messageController.js        # Chat history
│   ├── routes/                         # API endpoints
│   │   ├── authRoutes.js
│   │   ├── articleRoutes.js
│   │   ├── incidentRoutes.js
│   │   ├── organizationRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── activityRoutes.js
│   │   ├── notificationRoutes.js       # /api/notifications
│   │   └── messageRoutes.js            # /api/messages
│   ├── utils/                          # Helper functions
│   │   ├── activityLogger.js
│   │   ├── validators.js
│   │   ├── constants.js
│   │   ├── mentions.js                 # @mention parsing and resolution
│   │   └── notificationHelper.js       # Create notifications
├── socket/                             # Socket.io server
│   └── index.js                    # WebSocket event handlers (Better Auth session auth)
├── package.json
├── .env                                # Environment variables
└── BACKEND_SETUP.md                    # Setup guide
```

---

## 🗄️ Database Models

### 1. **User**

```javascript
{
  name: String (required),
  email: String (required, unique, lowercase),
  password: String (8+ chars, hashed with bcrypt),
  organizationId: ObjectId (ref: Organization, nullable),
  role: "ADMIN" | "TEAM_LEAD" | "DEVELOPER" (default: DEVELOPER),
  isActive: Boolean (default: true),
  resetPasswordToken: String (optional),
  resetPasswordExpire: Date (optional),
  timestamps: { createdAt, updatedAt }
}
```

**Key Behaviors:**

- Password hashed automatically on save via `pre('save')` hook
- `organizationId = null` means user is removed from organization
- `isActive = false` for soft-deleted accounts
- Password field hidden by default (`.select(false)`)

---

### 2. **Organization**

```javascript
{
  name: String (required),
  createdBy: ObjectId (ref: User),
  members: [ObjectId] (array of User refs),
  timestamps: { createdAt, updatedAt }
}
```

**Key Relationships:**

- Created by the admin during registration
- Members array maintained via `$addToSet` (no duplicates)
- When a user is removed, they're pulled from this array

---

### 3. **Article**

```javascript
{
  title: String (required),
  content: String (required),
  category: String (backward compatibility),
  categories: [String],
  tags: [String],
  createdBy: ObjectId (ref: User, required),
  organizationId: ObjectId (ref: Organization, required),
  views: Number (default: 0),
  timestamps: { createdAt, updatedAt }
}
```

**Key Features:**

- Full-text search enabled on: title, content, tags, category, categories
- Supports both single category and multiple categories
- Soft-deleting not implemented (hard delete only)

---

### 4. **Incident**

```javascript
{
  title: String (required),
  description: String (required),
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" (default: MEDIUM),
  status: "OPEN" | "INVESTIGATING" | "FIXED" | "CLOSED" (default: OPEN),
  rootCause: String (nullable),
  resolutionSteps: String (nullable),
  createdBy: ObjectId (ref: User, required),
  organizationId: ObjectId (ref: Organization, required),
  assignedTo: ObjectId (ref: User, nullable),
  timestamps: { createdAt, updatedAt }
}
```

**Key Features:**

- Lifecycle: OPEN → INVESTIGATING → FIXED → CLOSED
- Can be assigned to team members
- Comments attached via separate Comment model

---

### 5. **Comment**

```javascript
{
  content: String (required),
  incidentId: ObjectId (ref: Incident, required),
  createdBy: ObjectId (ref: User, required),
  organizationId: ObjectId (ref: Organization, required),
  timestamps: { createdAt, updatedAt }
}
```

**Key Relationships:**

- Attached only to Incidents
- Cascading delete: When Incident is deleted, all Comments are deleted

---

### 6. **ActivityLog** (Audit Trail)

```javascript
{
  action: "CREATE" | "UPDATE" | "DELETE" | "LOGIN" | "LOGOUT" | "INVITE" | "ACCEPT_INVITE",
  resourceType: "USER" | "ARTICLE" | "INCIDENT" | "COMMENT" | "ORGANIZATION" | "INVITATION",
  resourceId: ObjectId (nullable),
  userId: ObjectId (ref: User, required),
  organizationId: ObjectId (ref: Organization, required),
  details: Mixed (flexible schema for rich metadata),
  timestamps: { createdAt, updatedAt }
}
```

**Key Details:**

- `details` object varies by action (e.g., title, severity for incidents)
- All mutations trigger activity logging
- Used for audit trails and activity feeds

---

### 7. **Invitation** (Token-Based)

```javascript
{
  email: String (required, lowercase),
  token: String (unique, sparse, SHA-256 hashed),
  organizationId: ObjectId (ref: Organization, required),
  invitedBy: ObjectId (ref: User, required),
  role: "ADMIN" | "TEAM_LEAD" | "DEVELOPER" (default: DEVELOPER),
  status: "PENDING" | "ACCEPTED" | "DECLINED" (default: PENDING),
  expiresAt: Date (default: 7 days from creation),
  timestamps: { createdAt, updatedAt }
}
```

**Key Security:**

- Raw token generated, only hash stored in DB
- Token expires after 7 days
- Status prevents reuse (once ACCEPTED, can't be used again)
- Supports orphaned account recovery (upsert pattern)

---

### 8. **OTP** (One-Time Password)

```javascript
{
  email: String (required, lowercase),
  otp: String (6-digit code, required),
  createdAt: Date (auto-expires after 10 minutes)
}
```

**Key Features:**

- TTL index: Auto-deleted after 600 seconds
- Used only during initial registration
- Prevents duplicate OTPs for same email

---

### 9. **Notification** (In-App)

```javascript
{
  userId: ObjectId (ref: User, indexed),
  type: "COMMENT" | "MENTION" | "INVITE" | "INCIDENT_ASSIGNED" | "INCIDENT_UPDATED",
  message: String (required),
  resourceType: "ARTICLE" | "INCIDENT" | "COMMENT" | "INVITATION" | "ORGANIZATION",
  resourceId: ObjectId (nullable),
  organizationId: ObjectId (ref: Organization),
  isRead: Boolean (default: false),
  timestamps: { createdAt, updatedAt }
}
```

**Key Details:**

- Compound index on `(userId, isRead, createdAt)` for efficient queries
- Created programmatically on: comment, @mention, incident assignment, status change
- Real-time delivery via Socket.io

---

### 10. **Message** (Team Chat)

```javascript
{
  sender: ObjectId (ref: User, required),
  content: String (required, trimmed),
  organizationId: ObjectId (ref: Organization, required),
  timestamps: { createdAt, updatedAt }
}
```

**Key Details:**

- Index on `(organizationId, createdAt)` for efficient history queries
- Messages created via Socket.io `message:send` event, not REST
- `GET /api/messages` fetches paginated history

---

## 🔌 API Routes & Controllers

### Authentication

All auth endpoints handled by **Better Auth** (mounted at `/api/auth/*`):

| Endpoint | Method | Description |
|---|---|---|
| `/api/auth/sign-in/email` | POST | Email/password sign-in |
| `/api/auth/sign-up/email` | POST | Email/password registration |
| `/api/auth/sign-out` | POST | Session sign-out |
| `/api/auth/forget-password` | POST | Send password reset email |
| `/api/auth/reset-password` | POST | Reset password with token |
| `/api/auth/get-session` | GET | Get current session |
| `/api/auth/me` | GET | Custom: returns user profile (Mongoose data) |

**Custom Middleware:** `auth/middleware.js` provides:
- `requireAuth` — verifies Better Auth session, sets `req.userId`, `req.organizationId`, `req.userRole`
- `authorize(...roles)` — RBAC check on `req.userRole`
- **Error:** Invalid credentials or user removed from organization

#### `POST /logout`

- **Controller:** `authController.logoutController`
- **Logic:** Clears `accessToken` cookie
- **Response:** Logout success

#### `GET /me` (Protected)

- **Controller:** `authController.getMe`
- **Middleware:** `requireAuth` (from `auth/middleware.js`)
- **Logic:** Returns current user profile with organization data
- **Response:** `{ id, name, email, role, organizationId, organizationName }`

---

### Articles (`/api/articles`)

#### `GET /` (Protected)

- **Controller:** `articleController.getArticles`
- **Query Params:** `page`, `limit`, `search` (MongoDB text search)
- **Response:** Paginated articles array with author details

#### `POST /` (Protected)

- **Controller:** `articleController.createArticle`
- **Input:** `{ title, content, category, categories, tags }`
- **Logic:** Creates article, logs activity
- **Response:** Created article object

#### `GET /:id` (Protected)

- **Controller:** `articleController.getArticleById`
- **Response:** Full article with author details

#### `PATCH /:id` (Protected)

- **Controller:** `articleController.updateArticle`
- **Input:** `{ title, content, category, categories, tags }`
- **Logic:** Updates article, logs activity
- **Response:** Updated article object

#### `DELETE /:id` (Protected)

- **Controller:** `articleController.deleteArticle`
- **Authorization:** ADMIN or TEAM_LEAD only
- **Logic:** Hard deletes article, logs activity
- **Response:** Success message

---

### Incidents (`/api/incidents`)

#### `GET /` (Protected)

- **Controller:** `incidentController.getIncidents`
- **Query Params:** `page`, `limit`
- **Response:** Paginated incidents with author and assignee details

#### `POST /` (Protected)

- **Controller:** `incidentController.createIncident`
- **Input:** `{ title, description, severity, status }`
- **Logic:** Creates incident, logs activity
- **Response:** Created incident object

#### `GET /:id` (Protected)

- **Controller:** `incidentController.getIncidentById`
- **Response:** Full incident with comments and author details

#### `PATCH /:id` (Protected)

- **Controller:** `incidentController.updateIncident`
- **Input:** `{ title, description, severity, rootCause, resolutionSteps, assignedTo }`
- **Logic:** Updates incident, logs activity
- **Response:** Updated incident object

#### `PATCH /:id/status` (Protected)

- **Controller:** `incidentController.updateIncidentStatus`
- **Input:** `{ status }`
- **Logic:** Updates status only, logs activity
- **Response:** Updated incident object

#### `DELETE /:id` (Protected)

- **Controller:** `incidentController.deleteIncident`
- **Authorization:** ADMIN or TEAM_LEAD only
- **Logic:** Cascades to Comments, logs activity
- **Response:** Success message

#### `POST /:id/comments` (Protected)

- **Controller:** `incidentController.addComment`
- **Input:** `{ content }`
- **Logic:** Creates comment, logs activity
- **Response:** Created comment object

---

### Organization (`/api/organization`)

#### `GET /team` (Protected)

- **Controller:** `organizationController.getTeam`
- **Query Params:** `page`, `limit`
- **Logic:** Fetches active members only
- **Response:** Paginated team members with roles

#### `POST /invite` (Protected, ADMIN/TEAM_LEAD)

- **Controller:** `organizationController.sendInvite`
- **Middleware:** `protect`, `authorize("ADMIN", "TEAM_LEAD")`
- **Input:** `{ email, role }`
- **Logic:**
  1. Checks no user exists with email
  2. Deletes any existing pending invites for email
  3. Generates raw 32-byte token
  4. Hashes token with SHA-256, stores hash in DB
  5. Logs invite activity
  6. Returns raw token in response (for logging to terminal)
- **Response:** `{ inviteLink, id, email, role, status }`
- **Link Format:** `/accept-invite?token=${rawToken}`

#### `POST /invite/accept` (Public)

- **Controller:** `organizationController.acceptInvite`
- **Middleware:** None (public endpoint)
- **Input:** `{ token, name, password }`
- **Logic:**
  1. Validates token, invitation status, expiry
  2. **UPSERT Pattern:**
     - If user exists: Update name, password, role, organizationId
     - If user doesn't exist: Create new user
  3. Adds user to organization members (using `$addToSet`)
  4. Marks invitation as ACCEPTED
  5. Logs accept-invite activity
  6. Generates JWT, sets HTTP-only cookie
- **Response:** User object with jwt cookie
- **Security:** Orphaned users can rejoin via new invites

#### `DELETE /team/:userId` (Protected, ADMIN only)

- **Controller:** `organizationController.removeTeamMember`
- **Middleware:** `protect`, checks `req.userRole === "ADMIN"`
- **Logic:**
  1. Prevents self-removal
  2. Verifies user belongs to organization
  3. **Hard Eviction:**
     - Sets `organizationId = null`
     - Sets `role = "DEVELOPER"` (demote)
     - Removes from members array
  4. Logs removal activity
- **Response:** Success message
- **Security:** Removed users immediately locked out (can't login, can't access dashboard)

---

### Dashboard (`/api/dashboard-stats`)

#### `GET /` (Protected)

- **Controller:** `dashboardController.getDashboardStats`
- **Response:** Organization stats (member count, article count, incident count, activity summary)

---

### Activity (`/api/activities`)

#### `GET /` (Protected)

- **Controller:** `activityController.getActivities`
- **Query Params:** None (fetches last 20)
- **Logic:** Fetches activity logs sorted by newest first, populates user data
- **Response:** Array of activity logs with user details

---

### Notifications (`/api/notifications`)

#### `GET /` (Protected)

- **Controller:** `notificationController.getNotifications`
- **Query Params:** `page`, `limit`
- **Logic:** Fetches user's notifications sorted by newest first
- **Response:** Paginated notifications with `unreadCount`

#### `GET /unread-count` (Protected)

- **Controller:** `notificationController.getUnreadCount`
- **Response:** `{ count }` (for badge display)

#### `PATCH /:id/read` (Protected)

- **Controller:** `notificationController.markAsRead`
- **Logic:** Marks single notification as read
- **Response:** Updated notification

#### `PATCH /read-all` (Protected)

- **Controller:** `notificationController.markAllAsRead`
- **Logic:** Marks all user's notifications as read
- **Response:** Success message

---

### Messages (`/api/messages`)

#### `GET /` (Protected)

- **Controller:** `messageController.getMessages`
- **Query Params:** `page`, `limit`
- **Logic:** Fetches organization chat history, newest first, reverse-chronological
- **Response:** Paginated messages with `{ sender { name, email } }`

---

### Socket.io Events (Real-Time)

| Event | Direction | Description |
|---|---|---|
| `connection` | Client → Server | JWT verified from handshake auth |
| `join:org` | Client → Server | Join org-specific room after auth |
| `message:send` | Client → Server | New chat message, saved to DB, broadcast to org room |
| `message:new` | Server → Client | Broadcast message to all org members |
| `comment:new` | Server → Client | New comment on incident, pushed to all viewers |
| `incident:updated` | Server → Client | Status/assignment changes pushed to org |
| `notification` | Server → Client | New notification pushed to specific user |
| `disconnect` | Client → Server | Leaves org room, cleans up |

---

## 🔐 Authentication & Authorization

### Middleware

#### `protect` - JWT Verification

```javascript
// Extracts JWT from cookies, verifies signature
// Sets: req.userId, req.organizationId, req.userRole
// Rejects if token invalid or expired
```

#### `authorize(...roles)` - Role-Based Access

```javascript
// Checks req.userRole against allowed roles
// Example: authorize("ADMIN", "TEAM_LEAD")
// Returns 403 if user role not in list
```

### Password Requirements

- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character: `@$!%*?&#`

### Token Security

**Access Token (JWT):**

- Algorithm: HS256
- Payload: `{ userId, organizationId, role }`
- Expiry: **15 minutes** (short-lived)
- Storage: HTTP-only cookie (`secure`, `sameSite: lax`)
- Sent on every API request automatically via cookies

**Refresh Token:**

- Storage: Separate HTTP-only cookie (`path: /api/auth/refresh`)
- Expiry: **7 days**
- Rotation: Every refresh invalidates the old token and issues a new one
- Revocation: All tokens revoked on logout, password change, or account deletion
- Replay Protection: Replaced token cannot be reused (checked via `isRevoked` flag)

**Invitation Token (Invite Links):**

- Generated: `crypto.randomBytes(32).toString('hex')` (raw)
- Stored: SHA-256 hash only (never raw token in DB)
- Expiry: 7 days
- Verification: Hash incoming raw token, compare with DB

---

## 🎯 Key Features

### 1. **Multi-Tenancy**

Every resource filtered by `organizationId`:

```javascript
// Articles belong to org, filtered on queries
const articles = await Article.find({ organizationId: req.organizationId });
```

### 2. **Role-Based Access Control**

- **ADMIN:** Full control (remove members, invite, manage articles/incidents)
- **TEAM_LEAD:** Can invite, create/edit articles/incidents
- **DEVELOPER:** Can create comments, view resources

### 3. **Audit Logging**

Every action logged with context:

```javascript
await logActivity({
  action: "CREATE",
  resourceType: "ARTICLE",
  resourceId: article._id,
  userId: req.userId,
  organizationId: req.organizationId,
  details: { title: article.title },
});
```

### 4. **Secure Invitations**

- Token-based secure links (SHA-256)
- 7-day expiry
- Orphaned account recovery (upsert)
- Prevents duplicate pending invites

### 5. **Team Member Removal**

- Hard eviction: `organizationId = null`
- Immediate access revocation
- Double-layer security: Login check + Dashboard check
- Activity logged for audit trail

### 6. **Activity Feed**

Activity tracking:

- CREATE, UPDATE, DELETE, LOGIN, LOGOUT, INVITE, ACCEPT_INVITE
- Rich metadata in `details` field
- Sorted by newest first
- User details populated

### 7. **Refresh Token Rotation**

- Short-lived access tokens (15min) minimize exposure window
- Refresh tokens rotated on every use — old tokens instantly revoked
- All tokens revoked on logout, password change, or account deletion
- Prevents replay attacks and limits breach impact

### 8. **Notification System**

- In-app notifications for comments, @mentions, incident assignments, status changes
- Unread count badge in Navbar
- Mark as read individually or bulk
- Real-time delivery via Socket.io

### 9. **Team Chat with Socket.io**

- Organization-wide real-time chat
- Messages persisted in MongoDB
- Paginated history via REST API
- Auto-connects on dashboard load
- Typing indicators ready for future enhancement

### 10. **@Mentions**

- Parse `@username` in comments
- Resolve users within the same organization
- Create MENTION notifications for mentioned users
- Emit real-time notification via Socket.io

---

## 🔄 Data Flow

### Registration Flow

```
Frontend
  ↓ POST /send-otp { email }
Backend (authService.sendOtp)
  ├─ Validate email format
  ├─ Check user doesn't exist
  ├─ Create OTP record (10 min TTL)
  └─ Log to terminal
  ↓
Frontend (User enters OTP)
  ↓ POST /register { name, email, organizationName, password, otp }
Backend (authService.register)
  ├─ Verify OTP matches
  ├─ Create Organization
  ├─ Create User (ADMIN role)
  ├─ Link User to Organization
  ├─ Generate JWT (7 days)
  └─ Set HTTP-only cookie
  ↓
Frontend Redirected to Dashboard
```

### Login Flow

```
Frontend authClient.signIn.email({ email, password })
  ↓ POST /api/auth/sign-in/email
Better Auth validates credentials
  └─ Sets session cookie (better-auth.session_token)
  ↓
Frontend Redirected to Dashboard
  ↓ useEffect → GET /api/auth/me (custom middleware)
Backend (requireAuth → getMe)
  ├─ Better Auth session verified by requireAuth middleware
  ├─ req.userId looked up via Mongoose User.betterAuthId
  └─ Return { organizationId, organizationName, role, ... }
  ↓
Frontend "THE BOUNCER" Check
  ├─ if (!organizationId) → "Access Revoked" page
  └─ else → Render Dashboard
```

### Invite & Accept Flow

```
Admin
  ↓ POST /organization/invite { email, role }
Backend (sendInvite)
  ├─ Verify email not already in org
  ├─ Generate raw 32-byte token, hash with SHA-256
  ├─ Create Invitation record
  └─ Console log invite link
  ↓
Invited User Clicks Link
  ↓ POST /organization/invite/accept { token, name, password }
Backend (acceptInvite)
  ├─ Hash raw token, find matching Invitation
  ├─ UPSERT Mongoose User (find or create by email)
  ├─ Update Invitation status to ACCEPTED
  └─ Return success → "Please sign in"
  ↓
User redirected to /login
  ↓ authClient.signIn.email({ email, password })
Better Auth creates user on first sign-in (or existing)
  └─ Session cookie set → Redirect to dashboard
```

### Team Member Removal Flow

```
Admin
  ↓ DELETE /organization/team/:userId
Backend (removeTeamMember)
  ├─ Verify userId is not self
  ├─ Verify user belongs to org
  ├─ SET organizationId = null (EVICTION)
  ├─ SET role = "DEVELOPER" (DEMOTE)
  ├─ Remove from members array ($pull)
  ├─ Log DELETE USER activity
  └─ Return success
  ↓
Removed User Tries to Login
  ↓ POST /login { email, password }
Backend (login)
  ├─ Verify password
  ├─ Check organizationId is NOT null ← REJECTION!
  └─ Throw: "You no longer have access..."
  ↓
Frontend Displays Error Message
  (User cannot proceed to dashboard)
```

---

## 🛡️ Security Considerations

### 1. **Session Security**

- Better Auth manages session tokens (HTTP-only, secure, sameSite)
- Session stored in `better-auth.session_token` cookie
- Configurable expiry (default: 7 days, TTL refresh: 1 day)
- MFA via TOTP authenticator app adds second factor

### 2. **Invitation Token Security**

- Raw token never stored in DB
- Only SHA-256 hash stored
- Raw token sent only in invite link (or terminal for dev)
- Cannot be reused after ACCEPTED
- Expires after 7 days
- Unique constraint on token field

### 3. **Access Control**

- `requireAuth` middleware verifies Better Auth session on protected routes
- `authorize` middleware checks role-based permissions
- Multi-tenancy: All queries filter by `organizationId`
- Removed users cannot login (Mongoose organizationId = null)
- Removed users cannot access dashboard (layout check via /me endpoint)

### 4. **Data Isolation**

```javascript
// Example: Users only see their org's articles
const articles = await Article.find({
  organizationId: req.organizationId, // Enforced on every query
});
```

### 5. **Audit Trail**

- All mutations logged to ActivityLog
- User and action tracked
- Provides accountability and forensics

### 6. **MFA (Multi-Factor Authentication)**

- TOTP via authenticator app (Google Authenticator)
- Enforced: users with 2FA enabled must enter code after login
- Managed by Better Auth's two-factor plugin

---

## 📊 Environment Variables

```env
MONGODB_URI=mongodb://...
NODE_ENV=development|production
PORT=5000
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5650
```

---

## 🚀 Starting the Server

```bash
# Install dependencies
npm install

# Set up .env file
cp .env.example .env

# Start server
npm run dev
```

Server runs on `http://localhost:5000` (or $PORT)

---

## 📝 Key Takeaways

✅ **Multi-tenant architecture** with org-level data isolation  
✅ **Role-based access control** (ADMIN > TEAM_LEAD > DEVELOPER)  
✅ **Secure token-based invitations** with SHA-256 hashing  
✅ **Orphaned account recovery** via upsert pattern  
✅ **Hard eviction** when users removed (can't login or access)  
✅ **Comprehensive audit logging** for all actions  
✅ **Better Auth** — session-based auth with MongoDB adapter  
✅ **TOTP MFA** — authenticator app for two-factor authentication  
✅ **Real-time Socket.io** — chat, live comments, and push notifications  
✅ **In-app notifications** — comments, @mentions, incident updates

This architecture ensures data security, multi-tenancy isolation, and seamless user management with strong audit capabilities.
