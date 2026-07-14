Here is a comprehensive Markdown document that outlines exactly how the Next.js frontend operates and what it expects from the Express.js backend.

You can save this as FRONTEND_WORKFLOW.md or API_SPEC.md in the root of your project. It will serve as your exact blueprint for building the backend.

# DevBase: Frontend Workflow & Backend API Specification This document outlines the data flow, state management, and API requirements for the DevBase frontend. Use this as a blueprint to build the Express.js / MongoDB backend. ## 🏗 Architecture Overview _ **Frontend:** Next.js 14 (App Router), React, Tailwind CSS v4, Framer Motion. _ **Backend Expectation:** Node.js, Express.js, MongoDB (Mongoose). _ **Authentication:** JWT stored securely in **HTTP-Only Cookies**. _ **API Communication:** All requests go through a central `fetchAPI` utility (`src/lib/api.ts`) configured with `credentials: 'include'` to automatically attach cookies. --- ## 🔐 1. Authentication & Middleware Workflow The frontend relies on cookie-based authentication to protect routes. ### How it works: 1. User submits credentials on `/login` or `/register`. 2. Frontend sends a `POST` request to the backend. 3. **Backend Action:** Validates credentials, creates a JWT, and sends it back as an **HTTP-Only Cookie** named `accessToken`. 4. **Next.js Middleware (`middleware.ts`):** Intercepts page requests. If the `accessToken` cookie exists, it allows access to `/dashboard`. If not, it redirects to `/login`. ### Required Auth Endpoints: | Method | Endpoint | Payload Expected | Response Expected | | :--- | :--- | :--- | :--- | | `POST` | `/api/auth/register` | `{ name, email, organizationName, password }` | `201 Created` + `Set-Cookie` header | | `POST` | `/api/auth/login` | `{ email, password }` | `200 OK` + `Set-Cookie` header | | `POST` | `/api/auth/logout` | None | `200 OK` + Clear `accessToken` cookie | --- ## 📊 2. Dashboard Workflow The dashboard (`/dashboard`) is a **Server Component**. It fetches high-level statistics before rendering the page. ### Required Endpoints: | Method | Endpoint | Purpose | | :--- | :--- | :--- | | `GET` | `/api/dashboard-stats` | Returns aggregate counts and recent incidents. | **Expected JSON Response:** ``json  {    "stats": {      "openIncidents": 3,      "activeUsers": 12,      "recentArticlesCount": 45    },    "recentIncidents": [      { "id": "1", "title": "DB Timeout", "severity": "HIGH", "status": "OPEN" }    ]  }   `

## 🚨 3. Incident Tracking Workflow

Incidents track production bugs. The frontend requires full CRUD capabilities, plus the ability to add comments and change statuses.

### Data Model Expectations (Enums):

- **Severity:** LOW, MEDIUM, HIGH, CRITICAL
- **Status:** OPEN, INVESTIGATING, FIXED, CLOSED

### Required Endpoints:

**MethodEndpointPurpose**GET/api/incidentsReturns an array of all incidents for the organization.POST/api/incidentsCreates a new incident.GET/api/incidents/:idReturns a single incident + its comments array.PATCH/api/incidents/:id/statusUpdates the status of an incident.POST/api/incidents/:id/commentsAdds a new comment to an incident.

**Expected POST Payload for Creation:**

JSON

`   {    "title": "Database timeout on production",    "description": "Getting 500 errors on the /api/users endpoint...",    "severity": "HIGH",    "status": "OPEN"  }   `

## 📚 4. Knowledge Base (Articles) Workflow

Articles are markdown-based documentation. Tags are sent as arrays.

### Required Endpoints:

**MethodEndpointPurpose**GET/api/articlesReturns an array of articles (should support search queries via URL params).POST/api/articlesCreates a new article.GET/api/articles/:idReturns full details of a specific article.

**Expected POST Payload for Creation:**

`   {    "title": "Setting up Redis Caching",    "category": "Backend",    "tags": ["redis", "caching", "performance"],    "content": "# Introduction\nWrite your technical guide here..."  }   `

## 🏢 5. Organization & Team Workflow (RBAC)

The frontend requires Role-Based Access Control to manage the team.

### Data Model Expectations (Roles):

- **Roles:** ADMIN, TEAM_LEAD, DEVELOPER

### Required Endpoints:

**MethodEndpointPurpose**GET/api/organization/teamReturns array of users in the current user's organization.POST/api/organization/inviteSends an email invite (or generates a link) for a new role.DELETE/api/organization/team/:idRemoves a user from the organization (Admin only).

**Expected Team Member Object:**

`   {    "id": "user-123",    "name": "Ali",    "email": "ali@devbase.com",    "role": "TEAM_LEAD",    "organizationId": "org-456"  }   `

## ⚙️ 6. Backend Configuration Requirements (Important)

To ensure the Next.js frontend can communicate with the Express backend without errors, the backend MUST be configured with the following:

1.  **CORS Setup:**

JavaScript
`` const corsOptions = {        origin: 'http://localhost:3000', // Your Next.js port        credentials: true, // CRITICAL: Allows cookies to be sent      };      app.use(cors(corsOptions));      ```  2.  **Cookie Parser:**      You must install and use `cookie-parser` in Express to read the incoming `accessToken` for protected routes.  ```javascript      const cookieParser = require('cookie-parser');      app.use(cookieParser());      ```  3.  **Error Formatting:**      The frontend `fetchAPI` wrapper expects errors to have a `message` property.  ```json      // Return errors like this:      { "message": "Invalid email or password" }      ``` ``
