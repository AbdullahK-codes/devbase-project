# Developer Knowledge Base & Incident Tracker (For Small Software Teams)

### The Problem

Small software companies, startups, and student teams repeatedly lose knowledge:

- "How did we fix this bug last month?"
- "Where is the deployment guide?"
- "Why was this database schema changed?"
- "What incidents happened in production?"
- "Which team member solved this issue before?"

Most teams use scattered WhatsApp messages, Slack chats, random Google Docs, and personal notes.

The result:

- Time wasted solving the same problems repeatedly.
- New developers take weeks to onboard.
- Knowledge disappears when employees leave.

# What You Build

A platform where teams can:

### Authentication & Authorization

- Register/Login
- JWT Authentication
- Refresh Tokens
- Protected Routes
- Role-Based Access Control

Roles:

- Admin
- Team Lead
- Developer

### Organizations

A user can:

- Create organization
- Invite members
- Accept invitations
- Manage team

This immediately makes the project feel like a real SaaS product.

### Knowledge Base

Users create technical articles:

Examples:

- "How to deploy Node.js application"
- "MongoDB backup process"
- "API authentication guide"

Features:

- Create article
- Read article
- Update article
- Delete article
- Tags
- Categories
- Search

### Incident Tracking System

Example:

> Production API returning 500 errors.

Create incident report:

- Title
- Description
- Severity
- Status
- Root Cause
- Resolution Steps

Lifecycle:

Open → Investigating → Fixed → Closed

### Comments & Collaboration

Users can:

- Comment on articles
- Discuss incidents
- Mention team members

### Activity Log

Every action is tracked.

Example:

- Abdullah created article
- Ali updated incident
- Ahmed deleted note

Recruiters love seeing audit systems.

### Notification System

In-app notifications:

- Someone comments
- Someone mentions you
- Invitation received
- Incident assigned

### Search System

Search by:

- Title
- Tags
- Categories
- Incident status

This demonstrates database querying skills.

### Dashboard

Show:

- Open incidents
- Closed incidents
- Recent articles
- Active users
- Team activity

# Why This Project Stands Out

Most junior portfolios contain:

- Todo App
- E-commerce Clone
- Chat App
- Blog

Recruiters see thousands of those.

This project demonstrates:

✅ Authentication

✅ Authorization

✅ CRUD

✅ Database Design

✅ SaaS Architecture

✅ Team Collaboration

✅ Audit Logging

✅ Notifications

✅ Search

✅ API Design

✅ Security Concepts

✅ Real Business Problem

# Architecture

### Backend

- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Cookie-based auth

Modules:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   auth  users  organizations  invitations  articles  incidents  comments  notifications  activity_logs   `

### Frontend

- Next.js
- Server Components
- Route Protection
- Dashboard UI
- Form Validation

Pages:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   /login  /register  /dashboard  /articles  /articles/[id]  /incidents  /incidents/[id]  /organization  /settings   `
