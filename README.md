# InteEdge – Insurance Management System for ESIC Workers

A complete, full-stack, role-based **Insurance Management System** designed for **ESIC (Employees' State Insurance Corporation) workers**, **Insurance Officers**, and **Administrators**. Built as a final-year engineering project using **React.js**, **Spring Boot**, **Spring Security (JWT)**, and **MySQL**.

---

## Key Features

### 1. Role-Based Access Control (3 Roles)
- **ESIC Worker (`ROLE_WORKER`)**
  - Secure self-registration with form validation & login.
  - View and update personal, employment, and bank account details.
  - Browse statutory ESIC insurance schemes and enroll in eligible policies.
  - Submit insurance claims online with multi-file supporting document uploads (PDF, JPG, PNG, DOC/DOCX).
  - Track claims in real time with a visual progress stepper, status history audit trail, and officer remarks.
  - Upload additional requested documents when flagged as `DOCS_REQUIRED`.
  - Reply to insurance officers and receive live notifications.
- **Insurance Officer (`ROLE_OFFICER`)**
  - View officer workbench and assigned claims queue.
  - Inspect and verify or reject individual claim documents.
  - Update claim statuses (`PENDING`, `UNDER_REVIEW`, `DOCS_VERIFIED`, `DOCS_REQUIRED`, `APPROVED`, `REJECTED`, `DISBURSED`).
  - Add remarks, request additional documents, and communicate directly with workers.
- **Administrator (`ROLE_ADMIN`)**
  - Executive dashboard with real-time KPIs, monthly claim charts, status donut chart, and recent activities.
  - Full ESIC worker management (search, pagination, register new worker, edit details, activate/deactivate accounts).
  - Full insurance policy management (create, edit, activate/deactivate statutory schemes).
  - Claim management with search, status/policy filtering, pagination, and officer assignment.
  - Reports & analytics page with live database aggregation and one-click CSV export.

### 2. Website Pages Included
1. **Home Page** (`/`) – Government-service portal hero, feature highlights, claim workflow overview, live ESIC schemes preview.
2. **Worker Registration Page** (`/register`) – Multi-section registration form with client & server validation.
3. **Login Page** (`/login`) – Role-based JWT authentication with quick-fill demo credential buttons.
4. **Worker Dashboard** (`/worker/dashboard`) – Total policies, active claims, approved claims, pending claims, totals, recent claims.
5. **Worker Profile Page** (`/worker/profile`) – Identity banner and editable personal/employment/bank details.
6. **Insurance Policy Listing & Details** (`/policies`, `/policies/:id`) – Search, category filter, full eligibility & document checklist, enroll/claim actions.
7. **Insurance Claim Submission Form** (`/worker/claims/new`) – Policy-aware validation, coverage cap check, multi-file upload with document types.
8. **Claim Tracking & Timeline Page** (`/worker/claims`, `/worker/claims/:id`) – Paginated history, visual progress stepper, audit trail, document verification, supplementary upload, communication thread.
9. **Admin Dashboard** (`/admin/dashboard`) – Live stats, SVG trend & status charts, recent claims & workers tables.
10. **Worker Management Page** (`/admin/workers`) – Search, pagination, register/edit modals, activate/deactivate confirmation dialog.
11. **Policy Management Page** (`/admin/policies`) – Create/edit modal, toggle status with confirmation dialog.
12. **Claim Management Page** (`/admin/claims`, `/officer/claims`) – Search, status & policy filters, pagination, officer assignment dropdown.
13. **Reports & Analytics Page** (`/admin/reports`) – Real-time metrics, 6-month trend chart, status donut chart, policy-wise bar breakdown, CSV export.
14. **Insurance Officer Dashboard** (`/officer/dashboard`) – Assigned queue KPIs and priority review table.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, HTML5, CSS3 (Navy/White/Light Blue Gov Portal Theme), Lucide Icons, Custom SVG Charts |
| **Backend** | Java 17+, Spring Boot 3.2.5, Spring Security 6, Spring Data JPA, Jakarta Validation, JJWT 0.11.5 |
| **Database** | MySQL 8.0+ (with optional H2 in-memory profile for quick local testing) |
| **API** | RESTful JSON & Multipart APIs, Stateless JWT Bearer Auth |

---

## Project Structure

```text
inteedge-esic-insurance/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/inteedge/insurance/
│       │   ├── InteEdgeApplication.java
│       │   ├── config/          # SecurityConfig, JwtService, JwtAuthFilter, CorsConfig, DataInitializer
│       │   ├── controller/      # Auth, Worker, Policy, Claim, Document, Notification, Report, Health
│       │   ├── dto/             # Request/Response DTOs with validation annotations
│       │   ├── entity/          # JPA entities matching all 8 database tables
│       │   ├── exception/       # GlobalExceptionHandler & custom exceptions
│       │   ├── repository/      # Spring Data JPA repositories with custom search/filter queries
│       │   └── service/         # Business logic & secure file storage services
│       └── resources/
│           ├── application.properties     # MySQL configuration (default)
│           └── application-h2.properties  # H2 in-memory fallback profile
├── database/
│   ├── schema.sql               # Full MySQL relational schema (8 tables, PK/FK/indexes)
│   └── seed_data.sql            # Sample ESIC data SQL script
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js           # Vite dev server + /api proxy to localhost:8080
│   └── src/
│       ├── main.jsx
│       ├── App.jsx              # Role-protected routes & layouts
│       ├── index.css            # Responsive navy/white/light-blue portal stylesheet
│       ├── components/          # PublicLayout, DashboardLayout, Charts, StatCard, StatusBadge, ConfirmDialog
│       ├── context/             # AuthContext, RouterContext, ToastContext
│       ├── pages/               # All 14 portal pages
│       ├── services/api.js      # Real Fetch API client (no mock/fake responses)
│       └── utils/format.js      # Currency, date, file size, status/role formatters
├── run_backend.bat
├── run_backend_h2.bat
├── run_frontend.bat
└── README.md
```

---

## Database Schema (8 Relational Tables)

1. `users` – Core auth credentials, contact info, role (`ROLE_WORKER`, `ROLE_OFFICER`, `ROLE_ADMIN`), active status.
2. `workers` – ESIC Insured Person details (`esic_ip_number`, `aadhaar_number`, employer, wage, address, bank account) linked 1:1 to `users`.
3. `insurance_policies` – Statutory ESIC benefit schemes (`policy_code`, coverage, wage %, eligibility, required documents).
4. `worker_policies` – Many-to-many join table tracking worker policy enrollments.
5. `insurance_claims` – Submitted claims (`claim_number`, claimed/approved amount, incident date, status, assigned officer, remarks).
6. `claim_documents` – Metadata & verification status for uploaded supporting files.
7. `claim_status_history` – Complete audit trail of every status transition and officer/worker remark.
8. `notifications` – Persistent user notifications with read/unread tracking and deep links.

---

## Sample Login Credentials

> These accounts are automatically seeded on first startup by `DataInitializer.java` (with real BCrypt-encoded passwords).

| Role | Email | Password |
| --- | --- | --- |
| **Administrator** | `admin@inteedge.gov.in` | `admin123` |
| **Insurance Officer** | `officer.verma@esic.gov.in` | `officer123` |
| **Insurance Officer** | `officer.sharma@esic.gov.in` | `officer123` |
| **Worker (Ramesh Kumar)** | `ramesh.kumar@worker.in` | `worker123` |
| **Worker (Priya Sharma)** | `priya.sharma@worker.in` | `worker123` |
| **Worker (Suresh Patel)** | `suresh.patel@worker.in` | `worker123` |
| **Worker (Anita Devi)** | `anita.devi@worker.in` | `worker123` |

---

## Setup & Run Instructions

### Prerequisites
- **Java 17+** (JDK installed or IntelliJ bundled JBR)
- **Apache Maven 3.8+** (or open `backend/` directly in IntelliJ IDEA)
- **MySQL 8.0+** (running on `localhost:3306`)
- **Node.js 18+** & **npm**

### Step 1: Configure MySQL Database
Option A (Automatic via Hibernate):
- Start MySQL Server and update username/password in `backend/src/main/resources/application.properties` if different from `root` / `root`.
- The JDBC URL includes `createDatabaseIfNotExist=true`, so `inteedge_db` and all 8 tables + demo data are created automatically on backend launch.

Option B (Manual SQL script):
```sql
SOURCE database/schema.sql;
```
*(Let `DataInitializer` seed users with valid BCrypt password hashes on first boot.)*

### Step 2: Run the Spring Boot Backend
On Windows, double-click **`run_backend.bat`** or run:
```bash
cd backend
mvn spring-boot:run
```
Backend starts at **`http://localhost:8080`**. Verify health at **`http://localhost:8080/api/health`**.

> **Quick Demo without MySQL:** Run `run_backend_h2.bat` (uses the `h2` Spring profile with automatic seeding and H2 console at `http://localhost:8080/h2-console`).

### Step 3: Run the React Frontend
On Windows, double-click **`run_frontend.bat`** (uses `frontend/dev-server.mjs` powered by `esbuild` so it works even on Windows PCs where Smart App Control blocks Rollup's native `.node` addon), or run:
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser. Both `dev-server.mjs` and Vite proxy all `/api` requests straight to `http://localhost:8080`.

---

## Key REST API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Backend & database connectivity check |
| `POST` | `/api/auth/login` | Public | Authenticate & receive JWT token |
| `POST` | `/api/auth/register` | Public | Register a new ESIC worker |
| `GET` | `/api/auth/me` | Auth | Get current logged-in profile |
| `GET` | `/api/policies` | Public | List all policies (includes `enrolled` flag for workers) |
| `GET` | `/api/policies/{id}` | Public | Get policy details |
| `POST` | `/api/policies` | Admin | Create new insurance policy |
| `PUT` | `/api/policies/{id}` | Admin | Update existing policy |
| `PATCH` | `/api/policies/{id}/toggle-status` | Admin | Activate / deactivate policy |
| `POST` | `/api/policies/{id}/enroll` | Worker | Enroll worker in a policy |
| `GET` | `/api/workers` | Admin/Officer | Paginated worker list with keyword search |
| `POST` | `/api/workers` | Admin | Register a worker from admin panel |
| `GET` | `/api/workers/officers` | Admin/Officer | List insurance officers for assignment |
| `GET` | `/api/workers/profile/me` | Worker | Get current worker profile |
| `PUT` | `/api/workers/{id}` | Admin/Worker | Update worker profile |
| `PATCH` | `/api/workers/{id}/toggle-status` | Admin | Activate / deactivate worker account |
| `POST` | `/api/claims/submit` | Worker | Multipart claim submission with document upload |
| `GET` | `/api/claims/my-claims` | Worker | Paginated claims for logged-in worker |
| `GET` | `/api/claims/officer/assigned` | Officer/Admin | Paginated assigned claims |
| `GET` | `/api/claims/all` | Admin/Officer | Search & filter all claims with pagination |
| `GET` | `/api/claims/{id}` | Auth (owner/staff) | Claim details, documents & audit history |
| `PATCH` | `/api/claims/{id}/status` | Officer/Admin | Update claim status & notify worker |
| `PATCH` | `/api/claims/{id}/assign` | Officer/Admin | Assign claim to an insurance officer |
| `POST` | `/api/claims/{id}/remarks` | Auth (owner/staff) | Add remark/reply to claim timeline |
| `POST` | `/api/claims/{id}/documents` | Auth (owner/staff) | Upload supplementary document |
| `GET` | `/api/documents/download/{file}` | Auth/Public link | Download uploaded claim document |
| `PATCH` | `/api/documents/{docId}/verify` | Officer/Admin | Verify or reject a claim document |
| `GET` | `/api/notifications` | Auth | List user notifications |
| `GET` | `/api/notifications/unread-count` | Auth | Unread notification count |
| `PATCH` | `/api/notifications/{id}/read` | Auth | Mark single notification as read |
| `PATCH` | `/api/notifications/mark-all-read` | Auth | Mark all notifications as read |
| `GET` | `/api/reports/worker-dashboard` | Worker | Worker dashboard KPIs & recent claims |
| `GET` | `/api/reports/officer-dashboard` | Officer/Admin | Officer workbench KPIs & priority claims |
| `GET` | `/api/reports/admin-dashboard` | Admin | Admin KPIs, recent claims & workers |
| `GET` | `/api/reports/analytics` | Admin/Officer | Comprehensive live analytics & trends |
