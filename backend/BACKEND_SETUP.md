# DevBase Backend - Complete Setup & Documentation

## 🚀 Quick Start

### 1. Environment Configuration

Replace the MongoDB URI in `.env` with your actual MongoDB connection string:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5650
PORT=5650
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Development Server

```bash
npm run dev
```

Server runs on `http://localhost:5000`

---

## 📚 MongoDB Collections

You need to create these collections in your MongoDB database. **Mongoose will automatically create them**, but here are the details:

### 1. **users**

- Stores user accounts
- Each user belongs to an organization
- Passwords are hashed with bcrypt
- Roles: ADMIN, TEAM_LEAD, DEVELOPER

### 2. **organizations**

- Represents a team/company
- Created when user registers
- Tracks members and who created it

### 3. **articles**

- Knowledge base articles
- Supports full-text search
- Tracks views
- Tags for categorization

### 4. **incidents**

- Production incidents/issues
- Status: OPEN, INVESTIGATING, FIXED, CLOSED
- Severity: LOW, MEDIUM, HIGH, CRITICAL

### 5. **comments**

- Comments on incidents (not articles per requirements)
- Links to incidents and users

### 6. **invitations**

- Pending team invites
- Contains secure tokens
- Expires after 7 days

### 7. **activitylogs**

- Audit trail of all actions
- Tracks who did what and when

---

## 🔑 Key Features Implemented

✅ **Authentication & Authorization**

- JWT-based authentication with HTTP-only cookies
- Strong password validation (8+ chars, uppercase, lowercase, number, special char)
- RBAC with 3 roles

✅ **Articles (Knowledge Base)**

- Full CRUD with pagination (default: 20 items/page)
- Full-text search across title, content, tags
- View tracking
- Only ADMIN/TEAM_LEAD can delete

✅ **Incidents**

- Full CRUD with pagination
- Status & severity tracking
- Comments support
- Status updates
- Only ADMIN/TEAM_LEAD can delete

✅ **Organization Management**

- Invite team members with secure tokens
- Invite links expire after 7 days
- Remove team members (admin only)
- Team listing with pagination

✅ **Dashboard**

- Open incidents count
- Critical incidents count
- Active users count
- Recent articles count
- Recent incidents list

✅ **Activity Logging**

- Automatically logs user actions
- Tracks resource changes

---

## 📡 API Endpoints

### Authentication

| Method | Endpoint             | Body                                          | Notes                           |
| ------ | -------------------- | --------------------------------------------- | ------------------------------- |
| POST   | `/api/auth/register` | `{ name, email, organizationName, password }` | Creates org & user as ADMIN     |
| POST   | `/api/auth/login`    | `{ email, password }`                         | Returns JWT in HTTP-only cookie |
| POST   | `/api/auth/logout`   | None                                          | Clears cookie                   |

**Password Requirements:**

- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character (@$!%\*?&)

Example: `SecurePass123!`

---

### Articles (Knowledge Base)

| Method | Endpoint            | Query Params             | Body                                     | Notes                        |
| ------ | ------------------- | ------------------------ | ---------------------------------------- | ---------------------------- |
| POST   | `/api/articles`     | -                        | `{ title, content, category?, tags? }`   | Any team member can create   |
| GET    | `/api/articles`     | `page?, limit?, search?` | -                                        | Returns paginated results    |
| GET    | `/api/articles/:id` | -                        | -                                        | Increments view count        |
| PATCH  | `/api/articles/:id` | -                        | `{ title?, content?, category?, tags? }` | Creator, ADMIN, or TEAM_LEAD |
| DELETE | `/api/articles/:id` | -                        | -                                        | ADMIN or TEAM_LEAD only      |

**Search Example:**

```
GET /api/articles?search=redis&page=1&limit=20
```

---

### Incidents

| Method | Endpoint                      | Query Params                        | Body                                                                             | Notes                        |
| ------ | ----------------------------- | ----------------------------------- | -------------------------------------------------------------------------------- | ---------------------------- |
| POST   | `/api/incidents`              | -                                   | `{ title, description, severity?, status? }`                                     | Any team member can create   |
| GET    | `/api/incidents`              | `page?, limit?, status?, severity?` | -                                                                                | Returns paginated results    |
| GET    | `/api/incidents/:id`          | -                                   | -                                                                                | Includes comments            |
| PATCH  | `/api/incidents/:id`          | -                                   | `{ title?, description?, severity?, rootCause?, resolutionSteps?, assignedTo? }` | Creator, ADMIN, or TEAM_LEAD |
| PATCH  | `/api/incidents/:id/status`   | -                                   | `{ status }`                                                                     | Updates status only          |
| DELETE | `/api/incidents/:id`          | -                                   | -                                                                                | ADMIN or TEAM_LEAD only      |
| POST   | `/api/incidents/:id/comments` | -                                   | `{ content }`                                                                    | Add comment to incident      |

**Status Values:** OPEN, INVESTIGATING, FIXED, CLOSED
**Severity Values:** LOW, MEDIUM, HIGH, CRITICAL

**Filter Example:**

```
GET /api/incidents?status=OPEN&severity=CRITICAL&page=1&limit=10
```

---

### Organization & Team

| Method | Endpoint                          | Body                        | Notes                          |
| ------ | --------------------------------- | --------------------------- | ------------------------------ |
| GET    | `/api/organization/team`          | -                           | List team members (paginated)  |
| POST   | `/api/organization/invite`        | `{ email, role? }`          | ADMIN/TEAM_LEAD only           |
| POST   | `/api/organization/invite/accept` | `{ token, name, password }` | Accept invite (no auth needed) |
| DELETE | `/api/organization/team/:userId`  | -                           | Remove member (ADMIN only)     |

**Invite Response includes:**

```json
{
  "inviteLink": "http://localhost:3000/invite/[token]"
}
```

---

### Dashboard

| Method | Endpoint               | Notes                              |
| ------ | ---------------------- | ---------------------------------- |
| GET    | `/api/dashboard-stats` | Returns stats and recent incidents |

**Response:**

```json
{
  "stats": {
    "openIncidents": 3,
    "activeUsers": 12,
    "recentArticlesCount": 45,
    "criticalIncidents": 2
  },
  "recentIncidents": [...]
}
```

---

## 📋 Pagination

All list endpoints support pagination with default `limit=20`:

```
GET /api/articles?page=1&limit=10
GET /api/incidents?page=2&limit=20
GET /api/organization/team?page=1&limit=15
```

**Response includes pagination object:**

```json
{
  "data": [...],
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 20,
    "totalPages": 8
  }
}
```

---

## 🔐 Permission Model

### All Team Members (DEVELOPER, TEAM_LEAD, ADMIN)

- ✅ Create articles
- ✅ Create incidents
- ✅ Comment on incidents
- ✅ View all articles/incidents
- ✅ Edit their own articles/incidents

### Team Leads & Admins

- ✅ Delete articles
- ✅ Delete incidents
- ✅ Send team invitations
- ✅ Edit any article/incident

### Admins Only

- ✅ Remove team members
- ✅ Manage organizational settings

---

## 🛠 Development Notes

### File Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/             # Business logic
│   │   ├── authController.js
│   │   ├── articleController.js
│   │   ├── incidentController.js
│   │   ├── organizationController.js
│   │   └── dashboardController.js
│   ├── models/                  # Mongoose schemas
│   │   ├── User.js
│   │   ├── Organization.js
│   │   ├── Article.js
│   │   ├── Incident.js
│   │   ├── Comment.js
│   │   ├── Invitation.js
│   │   └── ActivityLog.js
│   ├── auth/
│   │   ├── index.js             # Better Auth config (MongoDB adapter, TOTP, admin plugins)
│   │   └── middleware.js        # requireAuth + authorize middleware (session-based)
│   ├── routes/                  # API endpoints
│   │   ├── authRoutes.js        # Only GET /me (Better Auth handles everything else)
│   │   ├── articleRoutes.js
│   │   ├── incidentRoutes.js
│   │   ├── organizationRoutes.js
│   │   └── dashboardRoutes.js
│   ├── utils/
│   │   ├── validators.js        # Email, password validation
│   │   └── constants.js         # Enums and constants
│   ├── app.js                   # Express setup
│   └── server.js                # Entry point
├── socket/                      # Socket.io handlers (Better Auth session auth)
│   └── index.js
├── .env                         # Environment variables
└── package.json
```

### Authentication: Better Auth

Auth is handled by **Better Auth** (session-based, not JWT):

- Session stored in HTTP-only cookie (`better-auth.session_token`)
- Session expiry: 7 days, auto-refresh at 1 day
- TOTP two-factor via authenticator app
- Password reset via email link
- All auth endpoints at `/api/auth/*`

### Activity Logging

All state-changing operations are automatically logged:

- CREATE, UPDATE, DELETE actions
- INVITE, ACCEPT_INVITE actions

---

## ⚠️ Important Notes

1. **CORS:** Frontend must send requests with `credentials: 'include'`

2. **Middleware Order:** Better Auth handler is mounted at `/api/auth/*` and handles sign-in, sign-up, password reset, etc. Only `GET /api/auth/me` uses a custom route.

3. **Socket.io:** Socket connections authenticate via Better Auth session cookie (handshake.headers.cookie)

4. **Error Format:** All errors follow the format `{ message: "error description" }`

5. **MongoDB Index:** Articles have full-text search index on title, content, tags, category

6. **Invitation Expiry:** Invitations expire after 7 days

---

## 🧪 Testing

### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "organizationName": "Acme Corp",
    "password": "SecurePass123!"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

### Create Article (needs cookie)

```bash
curl -X POST http://localhost:5000/api/articles \
  -H "Content-Type: application/json" \
  -b "accessToken=YOUR_JWT_TOKEN" \
  -d '{
    "title": "How to Deploy Node.js",
    "content": "# Guide...",
    "category": "Backend",
    "tags": ["deployment", "nodejs"]
  }'
```

---

## 🐛 Troubleshooting

### "MongoDB connection failed"

- Check MONGODB_URI in .env
- Verify cluster is running and accessible
- Check IP whitelist in MongoDB Atlas

### "Token is invalid or expired"

- Frontend must send `credentials: 'include'` in requests
- Check browser cookies for `accessToken`

### "Password must be at least..."

- Password must meet all 4 requirements (length, uppercase, lowercase, number, special char)

### CORS errors

- Verify FRONTEND_URL in .env matches your frontend origin
- Ensure credentials: true is set in frontend requests

---

## 📞 Support

If you encounter issues or need modifications to the backend, refer to this guide and the code comments throughout the implementation.

Good luck! 🚀
