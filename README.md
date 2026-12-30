# JoinHope — Hope Foundation (UK)

**JoinHope** is an AI-assisted volunteer engagement and project management platform for **Hope Foundation (UK)**.

This repository contains **Phases 1–5** of JoinHope:
- **Phase 1:** Project foundation, Firebase Authentication & Admin SDK verification, PostgreSQL RBAC (`VOLUNTEER` / `ADMIN`), volunteer profile management, admin dashboard, and project management.
- **Phase 2:** Volunteer opportunity directory with search & filters, project details with eligibility checks, volunteer application submission & withdrawal, volunteer **My Applications** tracking, and administrator **Application Management** with live statistics.
- **Phase 3:** Enhanced volunteer profiles, transparent weighted rule-based matching engine, personalised **Recommended Opportunities**, administrator **Applicant Matching Console**, transactional **Volunteer Allocation**, and **Project Team Formation & Management**.
- **Phase 4:** Project progress updates & milestones, team announcements, persistent deduplicated in-app notifications (`eventKey`), administrator-verified volunteer contribution tracking, structured project completion review, and explicit transactional administrator-approved project closure.
- **Phase 5:** Role-aware **Gemini AI Virtual Assistant** with RAG over published FAQs, platform docs & authorized live data (including conversational project discovery reusing Phase 3 matching), **FAQ Knowledge Base**, **Analytics & Reporting** dashboard with PostgreSQL aggregations & SVG charts, **Volunteer Feedback** for completed projects, and downloadable **PDF Volunteer Certificates** with public verification (`/verify-certificate`).

---

## Technology Stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, React Router v6, Axios, Firebase Web SDK, Lucide icons
- **Backend:** Node.js, Express, TypeScript, Zod validation, Helmet, CORS, Prisma ORM, Firebase Admin SDK
- **Database:** PostgreSQL
- **Authentication:** Firebase Authentication + Firebase Admin SDK verification (no passwords stored in PostgreSQL)
- **Deployment targets:** Vercel (frontend), Render (backend), managed PostgreSQL

---

## Repository Structure

```text
joinhope/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   │       ├── migration_lock.toml
│   │       └── 20261229000000_init/migration.sql
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── config/        # env, firebase-admin, prisma client
│       ├── controllers/   # auth, volunteer, project, admin
│       ├── middleware/    # Firebase auth, RBAC, Zod validation, error handler
│       ├── routes/        # REST API route definitions
│       ├── scripts/       # provisionAdmin.ts CLI script
│       ├── services/      # business logic & Prisma queries
│       ├── types/         # Express Request augmentations
│       ├── utils/         # ApiError, asyncHandler, text sanitization
│       └── validators/    # Zod request schemas
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── assets/        # JoinHope SVG logo
        ├── components/    # common UI, navbar/sidebar/footer, ProjectForm
        ├── context/       # AuthContext (Firebase + backend role sync)
        ├── firebase/      # Firebase client initialization & error messages
        ├── hooks/         # useAuth
        ├── layouts/       # PublicLayout, VolunteerLayout, AdminLayout
        ├── pages/         # public/, volunteer/, admin/
        ├── routes/        # ProtectedRoute, RoleRoute, AppRoutes
        ├── services/      # Axios instance + API service modules
        └── types/         # Shared frontend TypeScript models
```

---

## Prerequisites

1. **Node.js** 18+ (20 LTS recommended) and **npm**
2. **PostgreSQL** 14+ (local installation or hosted instance such as Render/Supabase/Neon)
3. A **Firebase** project with:
   - **Email/Password** sign-in enabled under *Authentication → Sign-in method*
   - A **Web App** registered under *Project Settings → General* (for `frontend/.env`)
   - A **Service Account** private key generated under *Project Settings → Service accounts* (for `backend/.env`)

---

## Local Setup Instructions

### 1. Set Up Neon PostgreSQL

Create a project and database (e.g., `joinhope` or Neon's default `neondb`) in [Neon](https://neon.tech). Copy the **direct (unpooled)** PostgreSQL connection string (no `-pooler` suffix in the hostname) with `?sslmode=require` for `DATABASE_URL`.

*(If you switch to Neon's pooled `-pooler` URL for high-concurrency production traffic later, add `directUrl = env("DIRECT_URL")` to `backend/prisma/schema.prisma` and supply the unpooled URL in `DIRECT_URL` for Prisma Migrate.)*

### 2. Configure and Start the Backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` with your PostgreSQL connection string and Firebase Admin SDK credentials:

- `PORT=5000`
- `FRONTEND_URL=http://localhost:5173`
- `DATABASE_URL=postgresql://YOUR_DB_USER:YOUR_PASSWORD@ep-your-endpoint.eu-west-2.aws.neon.tech/joinhope?sslmode=require`
- `FIREBASE_PROJECT_ID=...`
- `FIREBASE_CLIENT_EMAIL=...`
- `FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"`
- `GEMINI_API_KEY=...` *(from Google AI Studio — backend only, never expose in `frontend/.env`)*
- `GEMINI_MODEL=gemini-3.6-flash` *(optional override)*

Generate the Prisma client and apply the database migration:

```powershell
npm run prisma:generate
npm run prisma:deploy
```

*(If creating new schema migrations during development, use `npm run prisma:migrate`.)*

Start the backend API server:

```powershell
npm run dev
```

Verify the API and database connection at `http://localhost:5000/api/health`.

### 3. Provision an Administrator Account

Public registration **always** creates `VOLUNTEER` accounts. To create or promote an administrator securely, run the CLI script from `backend/`:

```powershell
npm run admin:provision -- --email admin@hopefoundation.org.uk --password "YourStrongPassword123!"
```

If the email already exists in Firebase Authentication, the script reuses the existing Firebase UID and sets `role = ADMIN` in PostgreSQL.

### 4. Configure and Start the Frontend

Open a second terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

Edit `frontend/.env` with:

- `VITE_API_BASE_URL=http://localhost:5000/api`
- `VITE_FIREBASE_API_KEY=...`
- `VITE_FIREBASE_AUTH_DOMAIN=...`
- `VITE_FIREBASE_PROJECT_ID=...`
- `VITE_FIREBASE_STORAGE_BUCKET=...`
- `VITE_FIREBASE_MESSAGING_SENDER_ID=...`
- `VITE_FIREBASE_APP_ID=...`

Start the Vite dev server:

```powershell
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## REST API Endpoints (Phases 1–5)

All protected endpoints require `Authorization: Bearer <FIREBASE_ID_TOKEN>`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server and PostgreSQL health check |
| `POST` | `/api/auth/register` | Firebase token | Registers a **VOLUNTEER** account in PostgreSQL (rejects `role` overrides) |
| `GET` | `/api/auth/me` | Authenticated | Returns current user summary & DB-enforced role |
| `GET` | `/api/volunteers/me/profile` | `VOLUNTEER` | Fetch the signed-in volunteer's own profile |
| `PUT` | `/api/volunteers/me/profile` | `VOLUNTEER` | Create or update the signed-in volunteer's own profile |
| `GET` | `/api/admin/dashboard` | `ADMIN` | Live project, volunteer, and application dashboard counts |
| `GET` | `/api/admin/volunteers` | `ADMIN` | List registered volunteers and profile readiness |
| `GET` | `/api/admin/applications/stats` | `ADMIN` | Application totals by status and grouped by project |
| `GET` | `/api/admin/applications` | `ADMIN` | List applications (supports `projectId`, `status`) |
| `GET` | `/api/admin/applications/:id` | `ADMIN` | View individual application with applicant profile |
| `PATCH` | `/api/admin/applications/:id/decision` | `ADMIN` | Approve or reject a `PENDING` application (optional `rejectionReason`) |
| `GET` | `/api/opportunities` | `VOLUNTEER` | Browse open active opportunities (`search`, `category`, `location`, `skill`, `participationType`) |
| `GET` | `/api/opportunities/:id` | `VOLUNTEER` | Opportunity details with eligibility status & volunteer's existing application |
| `POST` | `/api/applications` | `VOLUNTEER` | Submit an application (prevents duplicates & closed/expired projects) |
| `GET` | `/api/applications/me` | `VOLUNTEER` | List the authenticated volunteer's own applications |
| `GET` | `/api/applications/me/:id` | `VOLUNTEER` | Fetch one application owned by the authenticated volunteer |
| `PATCH` | `/api/applications/me/:id/withdraw` | `VOLUNTEER` | Withdraw a `PENDING` application owned by the authenticated volunteer |
| `GET` | `/api/matching/recommendations` | `VOLUNTEER` | Ranked open, unapplied opportunities with match breakdowns (`search`, `category`, `participationType`, `minScore`) |
| `GET` | `/api/matching/recommendations/:projectId` | `VOLUNTEER` | Detailed compatibility explanation for a single non-draft project |
| `GET` | `/api/admin/matching/projects/:projectId` | `ADMIN` | Applicant compatibility rankings (`status`, `sortBy`, `sortOrder`) |
| `GET` | `/api/admin/projects/:projectId/allocations` | `ADMIN` | Project capacity, approved unassigned applicants, allocations & teams |
| `POST` | `/api/admin/projects/:projectId/assignments` | `ADMIN` | Allocate an `APPROVED` volunteer inside a row-locked transaction |
| `PATCH` | `/api/admin/projects/:projectId/assignments/:assignmentId` | `ADMIN` | Reassign volunteer to another team (or `teamId: null`) |
| `DELETE` | `/api/admin/projects/:projectId/assignments/:assignmentId` | `ADMIN` | Remove volunteer allocation (preserves application record) |
| `GET` | `/api/admin/projects/:projectId/teams` | `ADMIN` | List teams and members for a project |
| `POST` | `/api/admin/projects/:projectId/teams` | `ADMIN` | Create a named project team |
| `PATCH` | `/api/admin/projects/:projectId/teams/:teamId` | `ADMIN` | Update team name/description |
| `DELETE` | `/api/admin/projects/:projectId/teams/:teamId` | `ADMIN` | Delete team (members keep project allocation) |
| `POST` | `/api/admin/projects/:projectId/teams/:teamId/members` | `ADMIN` | Add an already allocated volunteer to a team |
| `DELETE` | `/api/admin/projects/:projectId/teams/:teamId/members/:assignmentId` | `ADMIN` | Remove volunteer from team (keeps project allocation) |
| `GET` | `/api/admin/projects/:projectId/lifecycle` | `ADMIN` | Full lifecycle overview (milestones, updates, announcements, contributions, closure review) |
| `POST` | `/api/admin/projects/:projectId/progress` | `ADMIN` | Add progress update, update overall %, notify assigned volunteers |
| `POST/PATCH/DELETE` | `/api/admin/projects/:projectId/milestones[/:milestoneId]` | `ADMIN` | Manage project milestones (notifies on completion) |
| `POST/PATCH/DELETE` | `/api/admin/projects/:projectId/announcements[/:announcementId]` | `ADMIN` | Manage team announcements (notifies on publish) |
| `POST` | `/api/admin/projects/:projectId/contributions` | `ADMIN` | Record verified contribution for assigned volunteer |
| `GET/PATCH` | `/api/admin/contributions[/:contributionId]` | `ADMIN` | List & edit verified contribution records |
| `POST` | `/api/admin/projects/:projectId/close` | `ADMIN` | Explicit transactional project completion & closure (soft-releases active assignments) |
| `GET` | `/api/lifecycle/my-projects` | `VOLUNTEER` | Active projects and completed participation history |
| `GET` | `/api/lifecycle/projects/:projectId` | `VOLUNTEER` | Read-only workspace for an assigned (active or historical) project |
| `GET` | `/api/lifecycle/my-contributions` | `VOLUNTEER` | Own verified contribution history |
| `GET` | `/api/notifications` | Authenticated | List own notifications & unread count (`?unreadOnly=true`) |
| `PATCH` | `/api/notifications/:id/read` | Authenticated | Mark own notification as read |
| `PATCH` | `/api/notifications/read-all` | Authenticated | Mark all own notifications as read |
| `POST` | `/api/chatbot/message` | Authenticated | Role-aware RAG AI Assistant (rate-limited, backend `GEMINI_API_KEY`) |
| `GET` | `/api/faqs` | Authenticated | Browse/search published FAQs |
| `GET/POST/PATCH/DELETE` | `/api/admin/faqs[/:id]` | `ADMIN` | Manage FAQ knowledge base entries |
| `GET` | `/api/admin/analytics` | `ADMIN` | Filtered PostgreSQL aggregations & monthly trends |
| `GET` | `/api/feedback/me` | `VOLUNTEER` | Completed projects eligible for feedback + own submissions |
| `POST/PATCH` | `/api/feedback[/me/:id]` | `VOLUNTEER` | Submit/edit own feedback for completed participated project |
| `GET` | `/api/admin/feedback` | `ADMIN` | Review feedback & average ratings by project |
| `GET` | `/api/certificates/verify/:code` | Public | Verify certificate validity (minimal fields only) |
| `GET` | `/api/certificates/me` | `VOLUNTEER` | List own issued certificates |
| `GET` | `/api/certificates/:id/download` | Owner or `ADMIN` | Download generated binary PDF certificate |
| `GET/POST` | `/api/admin/certificates` | `ADMIN` | List eligible/issued certificates & explicitly issue new ones |
| `PATCH` | `/api/admin/certificates/:id/revoke` | `ADMIN` | Revoke certificate while preserving audit record |
| `GET` | `/api/projects` | `ADMIN` | List projects (supports `search`, `status`, `participationType`) |
| `POST` | `/api/projects` | `ADMIN` | Create a new project (`createdBy` set from authenticated admin) |
| `GET` | `/api/projects/:id` | `ADMIN` | Fetch individual project details |
| `PATCH` | `/api/projects/:id` | `ADMIN` | Edit project information |
| `PATCH` | `/api/projects/:id/status` | `ADMIN` | Publish (`OPEN`), unpublish (`DRAFT`), or update lifecycle status |

---

## Type-Checking & Production Builds

```powershell
# Backend
cd backend
npm run typecheck
npm run build

# Frontend
cd frontend
npm run typecheck
npm run build
```

---

## Deployment Overview

- **Backend (Render):**
  - Root directory: `backend`
  - Build command: `npm install && npm run prisma:generate && npm run build`
  - Pre-deploy / start migration: `npm run prisma:deploy`
  - Start command: `npm start`
  - Environment variables: `DATABASE_URL`, `FRONTEND_URL` (your Vercel URL), `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `NODE_ENV=production`
- **Frontend (Vercel):**
  - Root directory: `frontend`
  - Build command: `npm run build`
  - Output directory: `dist`
  - Environment variables: `VITE_API_BASE_URL` (your Render URL + `/api`), plus all `VITE_FIREBASE_*` keys

---

## Phase 1 Verification Checklist

1. `GET /api/health` returns `{ status: "ok", database: "connected" }`.
2. Register a volunteer at `/register` → redirects to `/volunteer/dashboard`, DB `users.role` is `VOLUNTEER`.
3. Send `POST /api/auth/register` with `{ "role": "ADMIN" }` → rejected with `400` validation error.
4. Create and update a volunteer profile at `/volunteer/profile/edit` → persists across reload and logout/login.
5. Attempt to call `/api/admin/dashboard` or `/api/projects` using a volunteer's Firebase ID token → rejected with `403 Forbidden`.
6. Sign in with the provisioned administrator account → redirects to `/admin/dashboard` with real PostgreSQL counts.
7. Create a project as `Draft`, view details, edit fields, publish to `Open`, change status to `Ongoing` / `Completed`, and verify persistence after refresh.
8. Verify desktop, tablet, and mobile responsive layouts (collapsible navbar and admin drawer).

## Phase 5 Verification Checklist

1. Configure `GEMINI_API_KEY` in `backend/.env` (backend only — never in `frontend/.env`).
2. Run `npm run prisma:generate` and `npm run prisma:deploy` in `backend/`.
3. As **Admin**, create & publish FAQs at `/admin/faqs`; confirm published FAQs appear at `/volunteer/faqs` while unpublished entries stay hidden.
4. Open the **Ask JoinHope** chat widget as a volunteer and ask a natural-language discovery query (e.g., *"Are there any remote volunteering opportunities?"* or *"Show me opportunities in London"*). Confirm live database project cards appear without inventing details and that admin stats are never exposed.
5. As **Admin**, open `/admin/analytics` and test date, project, category, and status filters against live PostgreSQL data.
6. As a participating **Volunteer** on a `COMPLETED` project, submit and edit feedback at `/volunteer/feedback`; verify it appears in `/admin/feedback` with updated averages.
7. As **Admin**, issue a certificate at `/admin/certificates`, download the PDF, confirm the volunteer sees and downloads it at `/volunteer/certificates`, verify it publicly at `/verify-certificate`, and confirm revocation updates the public verification status to `REVOKED`.
