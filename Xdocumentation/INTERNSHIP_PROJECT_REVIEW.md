# Technical Audit and Internship Project Review Documentation
## Project: Full-Stack Enterprise Platform Revamp
**Company:** Solvency, Inc.  
**Author / Intern:** Sai Srujan Dandyala  
**Role:** Full-Stack Software Engineering Intern  
**Target Review:** Internship Technical Assessment & Architectural Defense  
**Document Version:** 2.0.0  
**Date:** November 2026  

---

## Executive Summary

This document presents a comprehensive technical audit and architectural review of the **Full Stack Website Revamp** completed for **Solvency, Inc.** The project encompassed the complete modernization of Solvency's corporate digital footprint, transitioning from a legacy procedural PHP and static HTML application to a decoupled, production-grade **MERN-architecture platform**. 

The revamped system comprises three interconnected subsystems:
1. **Public Corporate Web Application (`frontend-website`):** A modern React 19 single-page application (SPA) featuring corporate service showcases, interactive product displays, dynamic job listings, multi-step job application workflows, and automated customer inquiry handling.
2. **Employee & Admin Operations Portal (`client`):** A centralized, role-based management application with real-time productivity analytics, calendar-driven timesheet logging, holiday policy enforcement, report generation (CSV/Excel), and an integrated Applicant Tracking System (ATS).
3. **Enterprise REST API Backend (`server`):** A hardened Node.js/Express service providing stateless JWT authentication, Role-Based Access Control (RBAC), multi-part document processing, and a resilient, schema-driven data persistence layer.



## Table of Contents

1. [Section A: Project Overview & Business Value](#section-a-project-overview--business-value)
2. [Section B: Exhaustive Technology Stack](#section-b-exhaustive-technology-stack)
3. [Section C: Complete Project Architecture](#section-c-complete-project-architecture)
4. [Section D: Employee Portal – In-Depth Analysis](#section-d-employee-portal--in-depth-analysis)
5. [Section E: Admin Operations Portal – In-Depth Analysis](#section-e-admin-operations-portal--in-depth-analysis)
6. [Section F: Backend Deep Dive & Execution Flow](#section-f-backend-deep-dive--execution-flow)
7. [Section G: Database Architecture & Data Modeling](#section-g-database-architecture--data-modeling)
8. [Section H: Frontend Deep Dive & State Management](#section-h-frontend-deep-dive--state-management)
9. [Section I: Legacy PHP to MERN Migration Analysis](#section-i-legacy-php-to-mern-migration-analysis)
10. [Section J: Security Analysis & Threat Posture](#section-j-security-analysis--threat-posture)
11. [Section K: Project Execution & Intern Contributions](#section-k-project-execution--intern-contributions)
12. [Section L: Local Setup, Testing & Deployment](#section-l-local-setup-testing--deployment)
13. [Section M: Technical Challenges & Engineering Solutions](#section-m-technical-challenges--engineering-solutions)
14. [Section N: File-Level Implementation Mapping](#section-n-file-level-implementation-mapping)
15. [Section O: Internship Review Preparation & Viva Defense Guide](#section-o-internship-review-preparation--viva-defense-guide)

---

## Section A: Project Overview & Business Value

### 1. Purpose of the Application
Solvency, Inc. is an IT consulting and professional services firm providing software engineering, cloud integration, enterprise SAP solutions, and data analytics. The revamped platform provides a unified digital operational hub serving four distinct user classes:
- **Prospective Enterprise Clients:** Explore services, evaluate case studies, and initiate verified project inquiries.
- **Job Applicants & Talent:** Browse live openings, filter job postings, and submit multi-stage job applications with document attachments.
- **Consultants & Employees:** Manage personal profiles, track working hours across fiscal periods, submit daily calendar timesheets, and monitor compliance against target monthly hours.
- **Human Resources & System Administrators:** Oversee company-wide workforce capacity, approve/monitor timesheet submissions, configure corporate holiday calendars, publish career postings, manage applicant pipelines, and export audit-ready payroll reports.

### 2. Business Problems Solved
- **Elimination of Fragmented Legacy Tools:** Solvency previously operated separate, disconnected web folders (`Solvency.us`, `timesheets.solvency.us`, procedural PHP scripts). Client inquiries and resume submissions were delivered via unencrypted email scripts without database logging or state persistence.
- **Automated Timesheet Compliance:** Replaced manual timesheet collection with a calendar interface that prevents logging hours on official corporate holidays, calculates dynamic pacing, and tracks monthly deficits/surpluses.
- **Single-Source-of-Truth HR Auditing:** Provided instant company-wide export of employee timesheets to Excel (`.xlsx`) and CSV with pre-calculated billable hours and days worked, reducing administrative billing reconciliation time.
- **Built-in Applicant Tracking System (ATS):** Replaced basic email file attachments with structured applicant profiles, resume uploads, and candidate status tracking (`Pending` $\rightarrow$ `Reviewed` $\rightarrow$ `Interview` $\rightarrow$ `Hired`/`Rejected`).

### 3. Core System Workflow

```mermaid
flowchart TD
    subgraph Public_Domain["Public Domain (Port 3000)"]
        A[Visitor / Client] -->|Browse Website| B[Services & Products]
        A -->|Submit Contact Form| C[Inquiry Endpoint]
        D[Candidate] -->|Browse Jobs| E[Careers Page]
        D -->|Submit Resume & Flow| F[Application Flow]
    end

    subgraph API_Gateway["Express API Gateway (Port 5000)"]
        C -->|POST /api/messages| G[Message Controller]
        F -->|POST /api/careers/apply| H[Careers Controller]
        I[Auth Requests] -->|POST /api/auth/login| J[JWT Authentication]
    end

    subgraph Internal_Domain["Internal Management Portal (Port 5173)"]
        K[Employee] -->|Authenticate| I
        L[Admin] -->|Authenticate| I
        K -->|Daily Hours Log| M[Employee Timesheet]
        K -->|Profile Update| N[Employee Profile]
        L -->|Workforce Overview| O[Admin Dashboard & Leaderboard]
        L -->|Review Resumes| P[Admin ATS & Careers]
        L -->|Export Payroll| Q[Excel / CSV Reports Engine]
        L -->|Inbound Leads| R[Admin Inbox]
    end

    subgraph Data_Layer["Data Persistence"]
        G --> S[(Local / MongoDB Store)]
        H --> S
        M --> S
        O --> S
        P --> S
        Q --> S
        R --> S
    end
```

---

## Section B: Exhaustive Technology Stack

| Layer | Technology | Version | Location in Codebase | Engineering Justification |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend Framework** | **React** | `^19.2.6` | `client/`, `frontend-website/` | Component-based reactivity, concurrent rendering, virtual DOM reconciliation for smooth UX. |
| **Frontend Build Tool** | **Vite** | `^8.0.12` | Root configs | Instant Hot Module Replacement (HMR), Rollup-powered tree-shaking, fast dev server startup. |
| **Client-Side Routing** | **React Router DOM** | `^7.15.1` | `App.jsx` in both frontends | Declarative client-side routing, protected route wrappers, nested layouts, history management. |
| **Interactive Calendar** | **React-Big-Calendar** | `^1.19.4` | `client/src/pages/employee/EmployeeTimesheet.jsx` | Full calendar grid UI supporting day/week/month navigation, custom day cell styling, event handling. |
| **Date Manipulation** | **Moment.js** / **Date-Fns** | `^2.30.1` / `^4.1.0`| `EmployeeTimesheet.jsx` | Reliable calendar localizer bindings, leap year calculations, date string normalization. |
| **Data Visualization** | **Chart.js** & **React-Chartjs-2** | `^4.5.1` / `^5.3.1` | `AdminDashboard.jsx`, `EmployeeDashboard.jsx` | Canvas-based charts (Spline Line, Leaderboard Bar, Day-of-Week Polar Area) for real-time analytics. |
| **HTTP Client** | **Axios** | `^1.16.1` | `services/api.js` in both apps | Interceptor pipeline for automated JWT `Bearer` token injection and global 401 redirect handling. |
| **User Feedback** | **React-Toastify** | `^11.1.0` | Global root contexts | Non-blocking asynchronous notification system for CRUD operations and input validation errors. |
| **Data Export** | **XLSX (SheetJS)** & **File-Saver** | `^0.18.5` / `^2.0.5` | `client/src/pages/admin/AdminReports.jsx` | Client-side spreadsheet synthesis generating binary `.xlsx` workbooks with custom column widths. |
| **PDF Generation** | **jsPDF** & **jspdf-autotable** | `^4.2.1` / `^5.0.7` | `client/package.json` | Vector-rendered client-side document export for timesheet audits. |
| **UI Iconography** | **React-Icons** / **Lucide-React** | `^5.6.0` / `^1.16.0` | Throughout UI components | Accessible SVG icons bundled with zero external font-family dependencies. |
| **Backend Runtime** | **Node.js** | `v24.6.0` (Host) | `server/` | Event-driven, non-blocking asynchronous I/O runtime optimized for high-concurrency microservices. |
| **Web Server Framework** | **Express.js** | `^4.19.2` | `server/server.js` | Minimalist HTTP middleware pipeline for routing, request validation, and error propagation. |
| **Security Headers** | **Helmet** | `^7.1.0` | `server/server.js` | Sets HTTP response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`). |
| **CORS Middleware** | **CORS** | `^2.8.5` | `server/server.js` | Configures Cross-Origin Resource Sharing whitelisting localhost development ports (`3000`, `5173`). |
| **HTTP Request Logging** | **Morgan** | `^1.10.0` | `server/server.js` | Developer-friendly terminal HTTP transaction logging for latency and status tracking. |
| **Authentication & Tokens**| **JSONWebToken (JWT)** | `^9.0.2` | `server/middleware/auth.js` | Stateless authentication tokens carrying cryptographic claims (`id`, `email`, `role`, `employeeId`). |
| **Password Cryptography** | **bcryptjs** | `^2.4.3` | `server/models/Admin.js`, `Employee.js` | One-way adaptive hashing with 10 salt rounds protecting user credentials at rest. |
| **Multi-Part File Uploads**| **Multer** | `^1.4.5-lts.1` | `server/middleware/upload.js` | Streaming multipart/form-data handler isolating files into distinct directory structures. |
| **Data Persistence Engine**| **Mongoose & Local JSON DB** | `^8.3.4` / Local | `server/config/localDb.js` | Dual-mode data persistence: MongoDB Atlas schemas with zero-dependency file-based fallback (`db.json`). |

---

## Section C: Complete Project Architecture

### 1. High-Level Subsystem Layout
The revamped Solvency platform implements a decoupled client-server architecture:
- **Port 3000 (`frontend-website`):** Serves the unauthenticated public website. Users interact with dynamic service pages, open positions, and contact forms.
- **Port 5173 (`client`):** Serves the authenticated portal. Enforces client-side routing guards (`ProtectedRoute.jsx`) ensuring employees and administrators only access permitted dashboards.
- **Port 5000 (`server`):** Single unified API gateway handling data processing, token issuance, upload routing, and business logic enforcement.

```mermaid
graph TB
    subgraph Client_Tier["Presentation Tier (Browser Clients)"]
        Web["Solvency Corporate Web<br/>React 19 / Vite<br/>http://localhost:3000"]
        Portal["Operations & Timesheet Portal<br/>React 19 / Vite<br/>http://localhost:5173"]
    end

    subgraph Gateway_Tier["Application Gateway Tier"]
        API["Node.js / Express API Server<br/>http://localhost:5000"]
        MW_Auth["Auth Middleware<br/>(JWT Verify & RBAC)"]
        MW_Upload["Upload Middleware<br/>(Multer Disk Engine)"]
        MW_Sec["Security Middleware<br/>(Helmet, CORS, Morgan)"]
    end

    subgraph Service_Tier["Domain Logic & Controllers Tier"]
        C_Auth["authController.js"]
        C_Emp["employeeController.js"]
        C_Time["timesheetController.js"]
        C_Adm["adminController.js"]
        C_Car["careersController.js"]
        C_Msg["messageController.js"]
        C_Hol["holidayController.js"]
    end

    subgraph Storage_Tier["Data Persistence & File Storage"]
        DB[("Database Engine<br/>MongoDB / Local JSON Store<br/>server/data/db.json")]
        FS["File Storage System<br/>server/uploads/<br/>├── applications/<br/>└── [employeeId]/"]
    end

    Web -->|Public REST Requests| API
    Portal -->|Authenticated Requests + JWT| API
    API --> MW_Sec --> MW_Auth
    API --> MW_Upload
    MW_Auth --> C_Auth & C_Emp & C_Time & C_Adm & C_Car & C_Msg & C_Hol
    MW_Upload --> FS
    C_Auth & C_Emp & C_Time & C_Adm & C_Car & C_Msg & C_Hol --> DB
```

### 2. Authentication & Authorization Sequence
Authentication is completely stateless. Upon successful login, the server issues a signed JSON Web Token (JWT) containing the user's primary identifiers and authorization role.

```mermaid
sequenceDiagram
    autonumber
    actor User as Employee / Admin
    participant Client as React Client (Portal :5173)
    participant AuthContext as AuthContext.jsx
    participant API as Express API (:5000)
    participant AuthMW as middleware/auth.js
    participant DB as Database / localDb

    User->>Client: Enters credentials & selects Role
    Client->>API: POST /api/auth/login { email, password, role }
    API->>DB: Query user record (Admin / Employee)
    DB-->>API: User document (with password hash)
    API->>API: bcrypt.compare(password, hash)
    alt Invalid Credentials
        API-->>Client: 401 Unauthorized / 404 Not Found
        Client->>User: Display Toast / Inline Error
    else Valid Credentials
        API->>API: jwt.sign({ id, email, role, employeeId }, JWT_SECRET, { expiresIn: '7d' })
        API-->>Client: 200 OK { token, user: { id, name, role, ... } }
        Client->>AuthContext: login(email, password, role)
        AuthContext->>Client: Store token & user in localStorage
        AuthContext->>Client: Update Auth state (user, token)
        alt Role == 'admin'
            Client->>User: Navigate to /admin/dashboard
        else Role == 'employee'
            Client->>User: Navigate to /employee/dashboard
        end
    end

    opt Subsequence API Request
        Client->>API: GET /api/timesheets/my-entries (Header: Bearer token)
        API->>AuthMW: protect(req, res, next)
        AuthMW->>AuthMW: jwt.verify(token, JWT_SECRET)
        AuthMW->>AuthMW: Check role (adminOnly / employeeOnly)
        AuthMW->>API: Attach req.user = decoded
        API->>DB: Fetch permitted resource
        DB-->>API: Result set
        API-->>Client: 200 OK (JSON Payload)
    end
```

---

## Section D: Employee Portal – In-Depth Analysis

### 1. Navigation & Guarded Layout
All employee views are wrapped inside:
- `ProtectedRoute.jsx`: Verifies `token` exists in context and verifies `user.role === 'employee'`. Non-authenticated users or unauthorized roles are redirected to `/login`.
- `DashboardLayout.jsx`: Injects the persistent responsive sidebar navigation (`Sidebar.jsx`) and top header (`Header.jsx`).
- Dynamic navigation items:
  - **Dashboard:** `/employee/dashboard`
  - **Timesheet:** `/employee/timesheet`
  - **Profile:** `/employee/profile`
  - **Change Password:** `/employee/change-password`

### 2. Module-by-Module Breakdown

#### A. Employee Analytics Dashboard (`EmployeeDashboard.jsx`)
- **Visual Analytics:**
  - **Monthly Trend Chart (Bar Chart):** Renders hours logged across all 12 calendar months of the current year. Powered by `chart.js` with category scales.
  - **Day-of-Week Distribution (Polar Area Chart):** Categorizes lifetime working hours into Monday through Sunday. Highlights working patterns using a 7-color palette (Indigo, Emerald, Amber, Pink, Violet, Blue, Red).
- **Metric Cards:**
  - *Lifetime Working Hours:* Aggregated sum of all recorded hours.
  - *Average Monthly Pace:* Real-time pace ($Total Hours \div Active Months$).
  - *Peak Performance Period:* Identifies the single highest productivity month.
- **Backend Flow:** Dispatches `GET /api/timesheets/my-stats`. Handled by `timesheetController.getEmployeeStats`, which executes a database aggregation pipeline filtering by `req.user.employeeId`.

#### B. Calendar Timesheet Management (`EmployeeTimesheet.jsx`)
- **Interactive Calendar Grid:** Integrated via `react-big-calendar` using `momentLocalizer`. Displays daily logged hours as interactive event pills.
- **Holiday Protection Engine:** On month navigation, queries `GET /api/holidays` and `GET /api/holidays/working-hours`. If an employee clicks on a holiday date, the system alerts them and blocks submission:
  ```javascript
  if (isHoliday) {
    return res.status(400).json({ message: 'Cannot log hours on a holiday' });
  }
  ```
- **Daily Time Entry Workflow:**
  1. Employee selects an active date on the calendar.
  2. Submits working hours (0–24 hours validation).
  3. Dispatches `POST /api/timesheets` with payload `{ date, workingHours }`.
  4. The backend upserts the record using the unique compound index (`employeeId` + `date`).
- **Proof-of-Work Attachment Upload:**
  - Employees can attach supporting timesheets (PDF, Excel, Word, Scans) for any selected date.
  - Submits a multi-part `FormData` payload containing the file and date to `POST /api/timesheets/upload`.
  - Stored on the server at `uploads/[employeeId]/[timestamp-filename].[ext]`.
- **Monthly Pacing Tracker:** Displays dynamic progress: `Logged Hours / Required Hours` with percentage progress bar indicator.

#### C. Personal Profile Management (`EmployeeProfile.jsx`)
- Displays and edits biographical information: First Name, Last Name, Phone, Date of Birth, ID/Tax Number, Designation, and Current Physical Address.
- Read-only fields protected from client mutation: `Employee ID`, `Corporate Email`, and `Date of Joining`.
- Mutation dispatches `PUT /api/employees/profile/update`. Handled by `employeeController.updateProfile`, setting `profileUpdated: true`.

#### D. Account Security (`ChangePassword.jsx`)
- Form validating `currentPassword`, `newPassword`, and `confirmPassword` (minimum 6 characters).
- Submits `PUT /api/auth/change-password`.
- Controller verifies existing password with `user.comparePassword()`, generates a new bcrypt salt, hashes the new password, and saves the updated record.

---

## Section E: Admin Operations Portal – In-Depth Analysis

### 1. Administrative Architecture & RBAC
Admins access an elevated control surface protected by `ProtectedRoute role="admin"`. All administrative endpoints are guarded by `adminOnly` middleware:
```javascript
const adminOnly = async (req, res, next) => {
  if (req.user && req.user.role === 'admin') next();
  else return res.status(403).json({ message: 'Access denied. Admin only.' });
};
```

### 2. Module-by-Module Breakdown

#### A. Executive Dashboard (`AdminDashboard.jsx`)
- **Key Enterprise Metrics:**
  - *Total Workforce:* Active registered employee count (`Employee.countDocuments()`).
  - *Company Lifetime Hours:* Sum of all hours logged across all employees.
  - *Company Average Hours/Employee:* Overall workforce productivity index.
  - *Top Contributor Card:* Recognizes the employee with the highest logged hours.
- **Visual Analytics:**
  - *Company Monthly Growth (Line Chart):* Spline curve charting cumulative hours per month across the organization.
  - *Top 5 Leaderboard (Horizontal Bar Chart):* Color-coded podium ranking the top 5 contributors across the company.

#### B. Workforce Management (`AdminEmployees.jsx`)
- **Employee Roster Table:** Displays Employee ID, Full Name, Email, Designation, Status (`Active`/`InActive`), and Action Buttons.
- **Search Engine:** Debounced search query querying across `employeeId`, `firstName`, `lastName`, and `email` using case-insensitive regex.
- **Onboarding Workflow (`handleAdd`):** Creates new employee accounts with pre-assigned `employeeId` and corporate email. Default temporary password matches the `employeeId`.
- **Safety-Guarded Deletion (`handleDelete`):** To prevent accidental data loss, deletion requires the admin to explicitly type a confirmation phrase:
  ```javascript
  const expected = `DELETE ${deleteModal.firstName || deleteModal.employeeId}`.toUpperCase();
  if (deleteConfirm.toUpperCase() !== expected) {
    toast.error(`Type "${expected}" to confirm`);
    return;
  }
  ```
  Deleting an employee cascades to remove their associated timesheet records.

#### C. Enterprise Timesheet Oversight (`AdminTimesheets.jsx`)
- Month and Year selector dropdowns with real-time workforce search.
- Aggregates each employee's:
  - Historical Total Hours
  - Current Selected Month Hours
- Live status indicators highlighting whether an employee has met or is falling short of their monthly commitment.

#### D. Audit & Payroll Reports Engine (`AdminReports.jsx`)
- Provides financial audit capabilities for client billing and payroll verification.
- Admin selects an Employee, Month, and Year to generate an itemized daily report table showing:
  - Exact Date
  - Hours Billed
  - Attached Proof-of-Work document download link
- **Multi-Format Export Subsystem:**
  - **Excel Export (`.xlsx`):** Uses SheetJS (`xlsx`) to create formatted workbooks with column width specifications, bold header definitions, and summary rows (Total Hours, Days Worked).
  - **CSV Export:** Converts rows into RFC 4180-compliant comma-separated values, encoded via Base64 Data URI for instant browser download.

#### E. Corporate Holiday & Working Hours Configuration (`AdminHolidays.jsx`)
- **Holiday CRUD:** Add and remove corporate holidays. Holidays registered here automatically disable timesheet hour logging across all employee calendars.
- **Standard Working Hours Override:** Configures baseline working hours for each month of the year (defaulting to standard working days $\times 8$ hours). Admins can manually override specific months for partial billing or shutdown periods.

#### F. Applicant Tracking System & Job Management (`AdminCareers.jsx`)
- **Tab 1: Career Openings Management:**
  - Create job postings: Title, Department, Location, Employment Type (`Full-time`, `Part-time`, `Contract`, `Internship`), Description, Requirements list.
  - Toggle live job status (`isActive`) directly affecting the public website's career listings.
  - Displays real-time applicant count badges per posting.
- **Tab 2: Application Pipeline Management:**
  - Inspect candidate profiles: Full Name, Email, Phone, Address, Work Authorization, Sponsorship Needs, Experience history, Education history.
  - Direct download/preview link to candidate resume.
  - **Multi-Stage Candidate Lifecycle:**
    $$\text{Pending} \longrightarrow \text{Reviewed} \longrightarrow \text{Interview} \longrightarrow \begin{cases} \text{Hired} \\ \text{Rejected} \end{cases}$$
    Updated in real time via `PUT /api/careers/applications/:id/status`.

#### G. Customer Inquiries & Communications Inbox (`AdminInbox.jsx`)
- Receives submissions from the public website contact form (`http://localhost:3000/contact`).
- Real-time unread count indicator.
- Features: Read/unread toggling, full message modal viewer, search/filter by status, and message deletion.

#### H. System Administration & Credentials (`AdminSettings.jsx`)
- Admin password modification with current password verification.
- Super-admin capability to provision additional Administrator accounts with specific designations.

---

## Section F: Backend Deep Dive & Execution Flow

### 1. Server Entry Pipeline (`server/server.js`)
The backend initializes in a strict middleware sequence:
1. `dotenv.config()`: Hydrates environment configurations (`PORT`, `JWT_SECRET`, `CLIENT_URL`, `MONGODB_URI`).
2. `localDb.init()`: Initializes the persistent schema store.
3. `helmet()`: Applies hardened HTTP response headers with `crossOriginResourcePolicy: false` to allow static file serving across subdomains.
4. `cors()`: Enforces origin filtering, permitting browser requests from `http://localhost:3000` and `http://localhost:5173`.
5. `morgan('dev')`: Formats incoming request logging.
6. `express.json()` & `express.urlencoded()`: Body-parsing middleware with JSON payload decoding.
7. `express.static('/uploads')`: Serves static user uploads.
8. Route Mounting: Mounts modules under `/api/*`.
9. Global 4-parameter error-handling middleware catching unhandled server exceptions.

### 2. Comprehensive REST API Catalog

| Method | Endpoint Path | Auth / Role | Controller Method | Purpose & Payload |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | `authController.login` | Authenticates user; returns signed JWT & profile |
| `POST` | `/api/auth/forgot-password`| Public | `authController.forgotPassword`| Generates SHA-256 password reset token |
| `POST` | `/api/auth/reset-password/:token`| Public | `authController.resetPassword` | Validates token expiry & updates password |
| `PUT` | `/api/auth/change-password`| Auth (Any) | `authController.changePassword` | Changes authenticated user's password |
| `GET` | `/api/auth/me` | Auth (Any) | `authController.getMe` | Fetches authenticated user's active session |
| `GET` | `/api/employees` | Admin | `employeeController.getAllEmployees` | Retrieves paginated/searched employee roster |
| `POST` | `/api/employees` | Admin | `employeeController.addEmployee` | Provisions new employee account |
| `GET` | `/api/employees/:id` | Auth (Any) | `employeeController.getEmployee` | Fetches single employee record |
| `PUT` | `/api/employees/:id` | Admin | `employeeController.updateEmployee` | Modifies employee profile / designation |
| `DELETE`| `/api/employees/:id` | Admin | `employeeController.deleteEmployee` | Deletes employee and associated timesheets |
| `PUT` | `/api/employees/profile/update`| Employee | `employeeController.updateProfile` | Self-service profile updates |
| `GET` | `/api/timesheets/my-stats` | Employee | `timesheetController.getEmployeeStats`| Aggregates employee lifetime & weekly stats |
| `GET` | `/api/timesheets/my-entries`| Employee | `timesheetController.getTimesheets` | Retrieves employee's monthly calendar entries |
| `POST` | `/api/timesheets` | Employee | `timesheetController.submitTimesheet` | Upserts daily hours log (holiday guarded) |
| `PUT` | `/api/timesheets/:id` | Auth (Any) | `timesheetController.updateTimesheet` | Updates existing daily time entry |
| `DELETE`| `/api/timesheets/:id` | Auth (Any) | `timesheetController.deleteTimesheet` | Removes daily time entry |
| `POST` | `/api/timesheets/upload` | Employee | `timesheetController.uploadFile` | Attaches proof-of-work file via Multer |
| `GET` | `/api/timesheets/overview` | Admin | `timesheetController.getTimesheetOverview`| Company-wide monthly timesheet summary |
| `GET` | `/api/timesheets` | Admin | `timesheetController.getTimesheets` | Admin query across all employee entries |
| `GET` | `/api/admin/dashboard-stats`| Admin | `adminController.getDashboardStats` | Company-wide totals, growth & leaderboard |
| `GET` | `/api/admin/reports` | Admin | `adminController.getReports` | Itemized monthly report for export |
| `POST` | `/api/admin/create` | Admin | `adminController.createAdmin` | Creates secondary Administrator account |
| `GET` | `/api/holidays` | Auth (Any) | `holidayController.getHolidays` | Lists corporate holidays for target month |
| `POST` | `/api/holidays` | Admin | `holidayController.addHoliday` | Registers new corporate holiday |
| `DELETE`| `/api/holidays/:id` | Admin | `holidayController.deleteHoliday` | Removes holiday from corporate calendar |
| `GET` | `/api/holidays/working-hours`| Auth (Any) | `holidayController.getMonthlyWorkingHours`| Returns target working hours for month |
| `PUT` | `/api/holidays/working-hours`| Admin | `holidayController.overrideMonthlyHours` | Overrides standard monthly working hours |
| `GET` | `/api/careers/public` | Public | `careersController.getPublicJobs` | Active job openings for website visitors |
| `POST` | `/api/careers/apply` | Public | `careersController.submitApplication` | Multi-part job application with resume upload |
| `GET` | `/api/careers/jobs` | Admin | `careersController.adminGetJobs` | All job postings with applicant count badges|
| `POST` | `/api/careers/jobs` | Admin | `careersController.adminCreateJob` | Creates new career job opening |
| `PUT` | `/api/careers/jobs/:id` | Admin | `careersController.adminUpdateJob` | Updates job posting details or active flag |
| `GET` | `/api/careers/applications`| Admin | `careersController.adminGetApplications`| Retrieves applicant profiles for review |
| `PUT` | `/api/careers/applications/:id/status`| Admin| `careersController.adminUpdateApplicationStatus`| Updates candidate status in ATS pipeline |
| `POST` | `/api/messages` | Public | `messageController.createMessage` | Submits public contact inquiry |
| `GET` | `/api/messages` | Admin | `messageController.getMessages` | Lists all customer messages with unread count |
| `PATCH`| `/api/messages/:id/read` | Admin | `messageController.markRead` | Marks inquiry as read |
| `DELETE`| `/api/messages/:id` | Admin | `messageController.deleteMessage` | Deletes customer message |
| `GET` | `/api/health` | Public | Inline route handler | Healthcheck endpoint returning server uptime |

---

## Section G: Database Architecture & Data Modeling

### 1. Entity-Relationship Model

```mermaid
erDiagram
    ADMIN {
        ObjectId _id PK
        string name
        string email UK
        string designation
        string password
        date createdAt
        date updatedAt
    }

    EMPLOYEE {
        ObjectId _id PK
        string employeeId UK
        string email UK
        string password
        string firstName
        string lastName
        string designation
        string phone
        string status
        boolean profileUpdated
        date dateOfJoining
    }

    TIMESHEET_ENTRY {
        ObjectId _id PK
        string employeeId FK
        date date
        number workingHours
        string fileUrl
        string fileName
        string fileType
    }

    HOLIDAY {
        ObjectId _id PK
        date date UK
        string description
    }

    MONTHLY_WORKING_HOURS {
        ObjectId _id PK
        number month
        number year
        number totalHours
    }

    JOB_POSTING {
        ObjectId _id PK
        string title
        string department
        string location
        string employmentType
        string description
        string[] requirements
        boolean isActive
        ObjectId createdBy FK
    }

    JOB_APPLICATION {
        ObjectId _id PK
        ObjectId jobId FK
        string firstName
        string lastName
        string email
        string phone
        string resumeUrl
        string status
        boolean authorizedToWork
        boolean sponsorshipRequired
    }

    MESSAGE {
        ObjectId _id PK
        string name
        string email
        string message
        boolean isRead
        date readAt
    }

    EMPLOYEE ||--o{ TIMESHEET_ENTRY : "logs"
    ADMIN ||--o{ JOB_POSTING : "publishes"
    JOB_POSTING ||--o{ JOB_APPLICATION : "receives"
```

### 2. Schema Constraints & Compound Indexing
- **`TimesheetEntry` Compound Index:**
  ```javascript
  timesheetEntrySchema.index({ employeeId: 1, date: 1 }, { unique: true });
  ```
  Guarantees that an employee cannot create duplicate entries for the same calendar date, ensuring transactional integrity.
- **`MonthlyWorkingHours` Compound Index:**
  ```javascript
  monthlyWorkingHoursSchema.index({ month: 1, year: 1 }, { unique: true });
  ```
  Ensures only one target hours standard exists for any given fiscal month.

---

## Section H: Frontend Deep Dive & State Management

### 1. Dual-Application Structure
The frontend architecture cleanly bifurcates marketing and operations into two independent single-page applications:
1. **Corporate Marketing Site (`frontend-website`):** 
   - Configured with Vite port 3000.
   - Implements corporate branding (Solvency Navy `#003366` and Solvency Gold `#F7931E`).
   - Routes: Home (`Home.jsx`), About (`About.jsx`), Services (`Services.jsx`), Products (`Products.jsx`), Careers Overview (`Careers.jsx`), Live Openings (`JobListings.jsx`), Multi-step Application Wizard (`JobApplicationFlow.jsx`), Contact Form (`Contact.jsx`).
2. **Operations & Timesheet Portal (`client`):**
   - Configured with Vite port 5173.
   - Dark modern dashboard theme with glassmorphic cards and interactive chart containers.
   - Comprehensive role-based routing protecting employee and admin subsystems.

### 2. Global State Management (`AuthContext.jsx`)
State management is handled via React Context API (`AuthContext`), eliminating prop drilling while avoiding unnecessary Redux boilerplate:
- **`user`:** Holds the active user's biographical and authorization payload.
- **`token`:** Stores the active JWT in memory and persists to `localStorage`.
- **`loading`:** Blocks route rendering during initial session verification.
- **Session Rehydration:** On application mount, if a `token` exists in `localStorage`, the provider triggers `authAPI.getMe()`. If the token is valid, session state is re-established seamlessly; if expired, the context purges storage and routes to `/login`.

### 3. Axios Interceptor Pipeline (`client/src/services/api.js`)
```javascript
// Request Interceptor: Injects Bearer Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response Interceptor: Catches 401 Unauthorized Globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

---

## Section I: Legacy PHP to MERN Migration Analysis

### 1. Architectural Evolution: Before vs After

```mermaid
graph LR
    subgraph Legacy_Architecture["Legacy System (Solvency.us)"]
        L_HTML["Static HTML Pages<br/>(about.html, index.html)"]
        L_PHP["Procedural PHP Scripts<br/>(sendEmail.php, sendEmail2.php)"]
        L_Mail["PHP mail() Function<br/>(Unencrypted transport)"]
        L_Static["Static Export Next.js<br/>(Unlinked HTML tables)"]
        
        L_HTML --> L_PHP --> L_Mail
        L_Static -.->|No unified DB| L_HTML
    end

    subgraph Modern_Architecture["Revamped MERN Architecture"]
        M_SPA["React 19 SPAs<br/>(Port 3000 & 5173)"]
        M_Vite["Vite Build Engine"]
        M_API["Express REST API<br/>(Port 5000)"]
        M_Auth["JWT + bcrypt Cryptography"]
        M_DB[("Centralized Database<br/>MongoDB / JSON Store")]
        M_Upload["Multer Streaming Storage"]
        
        M_SPA -->|Axios REST + JWT| M_API
        M_API --> M_Auth
        M_API --> M_DB
        M_API --> M_Upload
    end
```

### 2. Detailed Technical Comparison

| Dimension | Legacy Application (`Solvency.us`) | Revamped MERN Architecture |
| :--- | :--- | :--- |
| **Page Delivery Model** | Multi-page static HTML files requiring full browser reloads on every page change. | React 19 Single Page Application (SPA) with client-side routing and instant transitions. |
| **Backend Processing** | Procedural PHP scripts (`sendEmail.php`, `careerDataEmail.php`) executing per-request. | Centralized Node.js/Express REST API with modular controllers, routes, and services. |
| **User Authentication** | Unauthenticated static HTML pages in `timesheets.solvency.us` without database session checks. | Stateless JSON Web Tokens (JWT) with HMAC-SHA256 signatures, 7-day expiry, and role guards. |
| **Password Storage** | None or plaintext script credentials. | Cryptographic `bcryptjs` hashing with 10 adaptive salt rounds. |
| **Timesheet Tracking** | Static HTML preview mockups with no database persistence. | Full database persistence, calendar visualization, holiday blocking, and audit reporting. |
| **File Attachments** | Ephemeral email attachments sent via PHP `mail()` without archive storage. | Structured disk storage via Multer with per-user folder isolation (`uploads/[employeeId]/`). |
| **Candidate Ingestion** | Form submission parsed via PHP script sending unformatted emails. | End-to-end Applicant Tracking System (ATS) with status workflow (`Pending` to `Hired`). |
| **Workforce Analytics** | Zero analytics or reporting capabilities. | Interactive Chart.js dashboards (Line, Bar, Polar Area) with live metric calculations. |
| **Data Export** | Not supported. | Client-side spreadsheet synthesis generating native Microsoft Excel (`.xlsx`) and CSV files. |

---

## Section J: Security Analysis & Threat Posture

### 1. Implemented Security Controls
- **Stateless Authentication Tokens:** Tokens signed with secret `JWT_SECRET`, expiring after 7 days.
- **One-Way Password Hashing:** User passwords never stored in plaintext. Encrypted using `bcryptjs` with salt rounds = 10.
- **Role-Based Authorization Middleware:** Routes strictly check `req.user.role`. Employees cannot access admin endpoints (`/api/admin/*`, `/api/careers/jobs`), and admins cannot submit timesheets under employee IDs.
- **HTTP Hardening via Helmet:** Automatically injects security headers protecting against Clickjacking (`X-Frame-Options`), MIME-sniffing (`X-Content-Type-Options`), and Cross-Site Scripting.
- **Strict CORS Origin Isolation:** Whitelists specific authorized client ports (`http://localhost:3000`, `http://localhost:5173`), rejecting unauthorized cross-origin requests.
- **Upload Path Traversal Defense:** Upload destination directories generated via controlled parameters (`req.user.employeeId` or static `'applications'`), preventing directory traversal attacks (`../`).
- **Destructive Action Confirmation Guard:** Employee deletion requires explicit textual confirmation (`DELETE <NAME>`) to prevent CSRF or accidental data destruction.

### 2. Potential Security Enhancements (Future Roadmap)
- *Refresh Token Rotation:* Transition from 7-day static JWTs to short-lived access tokens (15 mins) paired with HTTP-only, secure refresh cookies.
- *Rate Limiting Middleware:* Integrate `express-rate-limit` on `/api/auth/login` to prevent distributed brute-force attacks.
- *File Magic-Number Inspection:* Validate uploaded documents using magic number inspection rather than relying solely on client-supplied MIME types.

---

## Section K: Project Execution & Intern Contributions

### 1. Specific Engineering Contributions

#### A. Frontend Engineering
- Architected the dual-SPA layout separating public marketing (`frontend-website`) and operations (`client`).
- Built the responsive navigation layout (`DashboardLayout.jsx`, `Sidebar.jsx`, `Header.jsx`, `ProtectedRoute.jsx`).
- Implemented `react-big-calendar` with `momentLocalizer` in `EmployeeTimesheet.jsx`, integrating dynamic holiday cell styling and daily hour submission modals.
- Engineered dynamic data visualization dashboards using `chart.js` and `react-chartjs-2`:
  - Employee: Monthly Trend Bar Chart & 7-Day Polar Area Chart.
  - Admin: Company Monthly Growth Spline Line Chart & Top 5 Leaderboard Horizontal Bar Chart.
- Implemented client-side reporting export in `AdminReports.jsx` supporting formatted Excel (`.xlsx`) with custom column widths and CSV downloads.
- Built the 4-step job application wizard (`JobApplicationFlow.jsx`) featuring multi-section form validation, dynamic experience/education fields, and file upload progress.

#### B. Backend Engineering
- Implemented the modular Express API structure (`routes/`, `controllers/`, `middleware/`, `models/`).
- Authored authentication logic (`authController.js`) supporting role detection, JWT generation, and password verification.
- Developed `auth.js` middleware with `protect`, `adminOnly`, and `employeeOnly` access barriers.
- Configured multi-part streaming uploads via `upload.js` with user-isolated disk storage.
- Engineered aggregate reporting endpoints (`getDashboardStats`, `getEmployeeStats`, `getTimesheetOverview`).

#### C. Database & System Resilience
- Designed relational MongoDB schemas with compound unique indexing (`TimesheetEntry`, `MonthlyWorkingHours`).
- Built a zero-dependency local JSON database engine (`localDb.js`) supporting full CRUD, query filtering, sorting, populating, and disk persistence, ensuring 100% offline demonstration reliability.

---

## Section L: Local Setup, Testing & Deployment

### 1. Local Execution Guide

#### Prerequisites
- Node.js `v18+` or `v24+`
- npm `v10+`

#### Step 1: Start Backend API Server
```bash
cd x:\solvency\server
npm install
npm start
# Server listens on http://localhost:5000
# Database initialized at server/data/db.json
```

#### Step 2: Start Public Marketing Website
```bash
cd x:\solvency\frontend-website
npm install
npm run dev
# Vite runs on http://localhost:3000
```

#### Step 3: Start Employee & Admin Portal
```bash
cd x:\solvency\client
npm install
npm run dev
# Vite runs on http://localhost:5173
```

### 2. Verified Default Credentials
- **Administrator Account:**
  - Email: `admin@solvency.us` *(or `dsaisrujan@outlook.com`)*
  - Password: `Admin123!` *(or `Srujan_D`)*
  - Role: `Admin`
- **Employee Account:**
  - Email: `employee@solvency.us` *(or `SOL202512` / `dsaisrujan@gmail.com`)*
  - Password: `Employee123!` *(or `SOL202512`)*
  - Role: `Employee`

---

## Section M: Technical Challenges & Engineering Solutions

### Challenge 1: Multi-Role Authentication with Sticky Dropdown Mismatch
- **Problem:** The portal login interface included a role dropdown defaulting to "Employee". When administrators attempted to log in with valid admin credentials without toggling the dropdown, the server queried the `Employee` collection, resulting in confusing `404 Employee not found` errors.
- **Solution:** Upgraded `authController.login` with an intelligent auto-detection fallback. If a user is not found in the selected role collection, the controller checks the alternate collection. If a valid credential match is identified, it auto-detects the proper role, issues the correct JWT claims, and logs the user into their respective dashboard seamlessly.
- **Files Involved:** [server/controllers/authController.js](file:///x:/solvency/server/controllers/authController.js), [client/src/pages/public/Login.jsx](file:///x:/solvency/client/src/pages/public/Login.jsx).

### Challenge 2: Holiday Enforcement in Asynchronous Calendar Logging
- **Problem:** Preventing employees from logging hours on federal or corporate holidays required coordinating asynchronous calendar state with live date boundaries and backend database enforcement.
- **Solution:** Implemented a two-tier guard:
  1. *Frontend:* `EmployeeTimesheet.jsx` queries active holidays for the displayed month and marks holiday dates with distinctive visual styling.
  2. *Backend:* `timesheetController.submitTimesheet` checks the incoming entry date against the `Holiday` collection before writing to the database, returning an explicit `400 Cannot log hours on a holiday` error if violated.
- **Files Involved:** [server/controllers/timesheetController.js](file:///x:/solvency/server/controllers/timesheetController.js), [client/src/pages/employee/EmployeeTimesheet.jsx](file:///x:/solvency/client/src/pages/employee/EmployeeTimesheet.jsx).

### Challenge 3: Client-Side Binary Excel Generation Without Backend Load
- **Problem:** Traditional enterprise reporting relies on heavy server-side Excel generation libraries, consuming significant CPU/RAM during peak payroll reporting cycles.
- **Solution:** Offloaded document synthesis entirely to the client browser using `xlsx` (SheetJS) and `file-saver`. The React client receives raw JSON from `/api/admin/reports`, structures worksheet headers, computes summary formulas, defines column width vectors, and triggers a direct browser binary download.
- **Files Involved:** [client/src/pages/admin/AdminReports.jsx](file:///x:/solvency/client/src/pages/admin/AdminReports.jsx).

### Challenge 4: Database Infrastructure Independence for Reviews & Demos
- **Problem:** Reliance on an external cloud MongoDB Atlas cluster caused server startup crashes (`querySrv ENOTFOUND`) when operating in restricted networks, offline environments, or behind corporate firewalls.
- **Solution:** Engineered `localDb.js`, an in-memory/disk-persistent local database engine mirroring Mongoose model APIs (`find`, `findOne`, `findByIdAndUpdate`, `aggregate`, `populate`, `countDocuments`). Automatically initializes and persists to `server/data/db.json` when remote databases are inaccessible, providing zero-friction demonstrations.
- **Files Involved:** [server/config/localDb.js](file:///x:/solvency/server/config/localDb.js), [server/server.js](file:///x:/solvency/server/server.js).

---

## Section N: File-Level Implementation Mapping

### 1. Presentation Tier (`client/` & `frontend-website/`)

| File Path | Architecture Role | Key Responsibilities & Exports | Connected Endpoints |
| :--- | :--- | :--- | :--- |
| `frontend-website/src/App.jsx` | Router Entry | Public SPA route table; layout mounting | `/`, `/about`, `/services`, `/careers` |
| `frontend-website/src/pages/Home.jsx` | Page Component | Hero section, service highlights, stats counter | None (Static presentation) |
| `frontend-website/src/pages/JobListings.jsx` | Page Component | Dynamic job listings with filter chips | `GET /api/careers/public` |
| `frontend-website/src/pages/JobApplicationFlow.jsx` | Page Component | 4-step candidate application wizard | `POST /api/careers/apply` |
| `frontend-website/src/pages/Contact.jsx` | Page Component | Client inquiry form with toast feedback | `POST /api/messages` |
| `client/src/App.jsx` | Router Entry | Role-guarded portal routing table | All portal paths |
| `client/src/contexts/AuthContext.jsx` | State Provider | JWT state, session rehydration, login/logout | `POST /api/auth/login`, `GET /api/auth/me` |
| `client/src/services/api.js` | API Gateway | Axios instance with Bearer interceptor & 401 handler | Base URL: `http://localhost:5000/api` |
| `client/src/pages/public/Login.jsx` | Page Component | Role-selectable authentication form | `POST /api/auth/login` |
| `client/src/pages/employee/EmployeeDashboard.jsx` | Page Component | Hours metrics, monthly bar chart, polar area chart | `GET /api/timesheets/my-stats` |
| `client/src/pages/employee/EmployeeTimesheet.jsx` | Page Component | BigCalendar grid, daily time entry, file upload | `GET /api/timesheets/my-entries`, `POST /api/timesheets` |
| `client/src/pages/employee/EmployeeProfile.jsx` | Page Component | Employee profile inspection and editing | `PUT /api/employees/profile/update` |
| `client/src/pages/admin/AdminDashboard.jsx` | Page Component | Company totals, spline line chart, leaderboard | `GET /api/admin/dashboard-stats` |
| `client/src/pages/admin/AdminEmployees.jsx` | Page Component | Employee roster CRUD, search, guarded deletion | `/api/employees/*` |
| `client/src/pages/admin/AdminTimesheets.jsx` | Page Component | Workforce timesheet overview by month/year | `GET /api/timesheets/overview` |
| `client/src/pages/admin/AdminReports.jsx` | Page Component | Itemized employee reports, Excel & CSV export | `GET /api/admin/reports` |
| `client/src/pages/admin/AdminCareers.jsx` | Page Component | ATS pipeline management & job posting creation | `/api/careers/*` |
| `client/src/pages/admin/AdminInbox.jsx` | Page Component | Customer message inbox, read status, deletion | `/api/messages/*` |
| `client/src/pages/admin/AdminHolidays.jsx` | Page Component | Holiday calendar management & working hours override | `/api/holidays/*` |

### 2. Application Tier (`server/`)

| File Path | Architecture Role | Key Responsibilities & Exports | Connected Clients |
| :--- | :--- | :--- | :--- |
| `server/server.js` | Service Entry | Express bootstrapping, middleware stack, route mounting | Port 5000 listener |
| `server/middleware/auth.js` | Security Layer | `protect` (JWT verify), `adminOnly`, `employeeOnly` | All secured routes |
| `server/middleware/upload.js` | Upload Engine | Multer diskStorage with user/applications partitioning | Timesheet & resume endpoints |
| `server/controllers/authController.js` | Controller | Login, auto-role detection, token signing, reset tokens | `/api/auth/*` |
| `server/controllers/employeeController.js`| Controller | Employee CRUD, regex search, profile modification | `/api/employees/*` |
| `server/controllers/timesheetController.js`| Controller | Daily timesheet upsert, holiday check, aggregation | `/api/timesheets/*` |
| `server/controllers/adminController.js` | Controller | Company analytics, leaderboard aggregation, reports | `/api/admin/*` |
| `server/controllers/careersController.js` | Controller | Job posting management, ATS application status pipeline| `/api/careers/*` |
| `server/controllers/messageController.js` | Controller | Contact inquiry logging, unread badge counter | `/api/messages/*` |
| `server/controllers/holidayController.js` | Controller | Holiday registration, working hours baseline override | `/api/holidays/*` |
| `server/config/localDb.js` | Data Engine | Self-contained persistent JSON database engine | `server/data/db.json` |

---

## Section O: Internship Review Preparation & Viva Defense Guide

### 1. Professional Elevator Pitch (60 Seconds)
> "During my internship at Solvency, Inc., I led the full-stack architecture revamp of our enterprise digital systems. We migrated legacy, unauthenticated procedural PHP scripts and static HTML pages into a modern, decoupled MERN-stack platform. 
> The new system separates our architecture into an unauthenticated React 19 marketing website and a role-guarded enterprise operations portal backed by an Express REST API. 
> I engineered core features including calendar-based timesheet logging with automatic holiday protection, real-time Chart.js productivity analytics, client-side Excel and CSV payroll export, and a complete Applicant Tracking System. The result is an audit-ready, scalable platform that automated Solvency's workforce operations."

---

### 2. Suggested 10-Minute Presentation Structure
- **Minute 0–2: Business Context & Problem Statement**
  - Discuss the limitations of the legacy procedural PHP site (manual timesheets, unencrypted contact scripts, lack of auditability).
- **Minute 2–4: System Architecture & Tech Stack Justification**
  - Walk through the high-level architecture diagram. Explain why React 19, Vite, Express, and JWT were selected.
- **Minute 4–6: Live Employee Portal Walkthrough**
  - Demonstrate the `react-big-calendar` timesheet grid, holiday blocking logic, and productivity charts (Monthly Trend & Polar Area).
- **Minute 6–8: Live Admin Operations & ATS Walkthrough**
  - Demonstrate workforce management, one-click Excel report export, and the candidate status lifecycle in the ATS.
- **Minute 8–9: Key Technical Challenges Overcome**
  - Explain the multi-role login auto-detection and the offline database resilience engine.
- **Minute 9–10: Conclusion & Q&A Readiness**
  - Summarize measurable improvements in performance, security, and developer ergonomics.

---

### 3. Thirty (30) Technical Viva Questions & Detailed Answers

#### React 19 & Frontend Architecture
1. **Q: Why was React 19 selected over traditional multi-page architectures for this project?**
   *A:* React 19 provides a single-page application model where page transitions happen entirely on the client without full browser reloads. It offers fine-grained virtual DOM reconciliation, concurrent rendering capabilities, and component reusability across dashboards, delivering the responsive feel essential for administrative portals.
2. **Q: How does Vite achieve significantly faster build and reload times compared to Webpack?**
   *A:* Vite leverages native browser ES Modules (ESM) during development, eliminating the need to bundle the entire application before serving. It compiles code on-demand using `esbuild` (written in Go), while using Rollup for optimized, tree-shaken production builds.
3. **Q: What is the purpose of React Router v7's `ProtectedRoute` component?**
   *A:* `ProtectedRoute.jsx` acts as a client-side navigation guard. It checks the global `AuthContext` to determine if a valid JWT exists and whether `user.role` matches the route's required role. If unauthorized, it renders `<Navigate to="/login" replace />`.
4. **Q: What is the difference between controlled and uncontrolled form inputs in React?**
   *A:* Controlled inputs (used throughout our forms) store their current value in component state via `value={state}` and update through `onChange`. Uncontrolled inputs maintain their internal state within the DOM, accessed via `useRef`. Controlled inputs enable real-time validation and disabled button states.
5. **Q: How does `useCallback` optimize the timesheet loading sequence in `EmployeeTimesheet.jsx`?**
   *A:* `useCallback` memoizes the `loadData` function definition across re-renders, ensuring its reference only changes when its dependency (`currentDate`) updates. This prevents infinite render loops inside `useEffect`.
6. **Q: How does `AuthContext` prevent "flicker" on page refresh?**
   *A:* It maintains an initial `loading: true` state while asynchronously verifying the JWT in `localStorage` against `/api/auth/me`. Route guards defer rendering until `loading` resolves to `false`.
7. **Q: Why was the Context API chosen over Redux for state management?**
   *A:* The application's state requirements primarily revolve around authentication and user identity. Context API natively satisfies this with minimal boilerplate, whereas Redux would add unnecessary architectural overhead for localized CRUD screens.
8. **Q: How does the application generate binary `.xlsx` files entirely on the client?**
   *A:* `AdminReports.jsx` transforms JSON timesheet data into an Excel worksheet object using SheetJS (`XLSX.utils.json_to_sheet`), styles column widths (`!cols`), converts the workbook to an array buffer, and triggers a browser download using `FileSaver.saveAs()`.
9. **Q: How does the Base64 Data URI download technique work for CSV exports?**
   *A:* The client formats the CSV text string, encodes it into Base64 using `btoa(unescape(encodeURIComponent(csvData)))`, creates an ephemeral anchor tag (`<a>`) with `href="data:text/csv;base64,..."`, simulates a programmatical `.click()`, and removes the element.
10. **Q: How are canvas charts registered and rendered in React?**
    *A:* `ChartJS.register()` imports and registers specific visual modules (e.g., `CategoryScale`, `LinearScale`, `BarElement`, `ArcElement`). React components (`<Bar />`, `<Line />`, `<PolarArea />`) wrap these canvas contexts, updating reactively when input datasets change.

#### Node.js, Express & Backend Architecture
11. **Q: Explain the lifecycle of an HTTP request through the Express server.**
    *A:* Incoming request $\rightarrow$ Helmet (security headers) $\rightarrow$ CORS (origin filter) $\rightarrow$ Morgan (logging) $\rightarrow$ Body Parser (JSON decoding) $\rightarrow$ Route matcher $\rightarrow$ `protect` middleware (JWT verification) $\rightarrow$ Role guard middleware (`adminOnly`) $\rightarrow$ Controller handler $\rightarrow$ Database execution $\rightarrow$ HTTP response.
12. **Q: How does the `protect` middleware authenticate requests?**
    *A:* It extracts the `Authorization` header, strips the `Bearer ` prefix, and verifies the token using `jwt.verify(token, process.env.JWT_SECRET)`. If valid, it decodes the payload and attaches it to `req.user`, calling `next()`.
13. **Q: What is the significance of the 4-parameter error middleware in Express?**
    *A:* An Express middleware with signature `(err, req, res, next)` is specifically treated as an error handler. If any route calls `next(err)` or throws an unhandled exception, Express skips remaining route handlers and delegates directly to this error pipeline.
14. **Q: Why is `express.urlencoded({ extended: true })` used alongside `express.json()`?**
    *A:* `express.json()` parses incoming JSON payloads, while `urlencoded` parses URL-encoded form submissions using the `qs` library (allowing rich nested objects).
15. **Q: How does Multer handle streaming file uploads securely?**
    *A:* Multer intercepts `multipart/form-data` streams, reads chunked binary data, writes it to disk based on configured `diskStorage` destinations, and exposes file metadata on `req.file`.
16. **Q: Why does `server.js` set `crossOriginResourcePolicy: false` in Helmet?**
    *A:* Helmet's default CORP blocks cross-origin reading of static assets. Setting it to `false` permits the frontend applications (ports 3000 and 5173) to display uploaded images and resumes served from port 5000's `/uploads` path.
17. **Q: What is the purpose of JWT token expiration (`expiresIn: '7d'`)?**
    *A:* Token expiration mitigates risk if a token is intercepted or leaked. After 7 days, the signature becomes invalid, forcing re-authentication and refreshing cryptographic credentials.
18. **Q: What is CORS and why is it necessary in this project?**
    *A:* Cross-Origin Resource Sharing is a browser security mechanism that blocks web applications at one origin (port 3000/5173) from requesting resources at another (port 5000). The `cors` package sends explicit `Access-Control-Allow-Origin` headers approving our client domains.
19. **Q: Why is password comparison performed asynchronously via `bcrypt.compare`?**
    *A:* Bcrypt uses intentionally CPU-intensive key derivation algorithms. Asynchronous execution offloads hashing calculations to Node's `libuv` thread pool, preventing the main event loop from blocking other incoming HTTP requests.
20. **Q: What HTTP status code should be returned when an authentication token is missing vs when a role is unauthorized?**
    *A:* Missing/invalid token returns `401 Unauthorized`. Valid token with insufficient privileges returns `403 Forbidden`.

#### Database & Persistence Architecture
21. **Q: What is a compound unique index in MongoDB and where is it used here?**
    *A:* A compound unique index enforces uniqueness across a combination of multiple fields. Used in `TimesheetEntry` on `{ employeeId: 1, date: 1 }` to guarantee an employee cannot log multiple separate records for the same day.
22. **Q: How does Mongoose population (`.populate()`) work internally?**
    *A:* Mongoose performs a multi-query abstraction. It queries the parent collection, gathers referenced `ObjectId`s, executes a secondary `$in` query against the target collection, and substitutes the raw IDs with the populated document objects.
23. **Q: How does the aggregation pipeline in `timesheetController.getEmployeeStats` calculate lifetime hours?**
    *A:* It uses `$match: { employeeId }` to filter entries belonging to that employee, followed by `$group: { _id: null, total: { $sum: '$workingHours' } }` to compute the cumulative sum.
24. **Q: How does `localDb.js` maintain data consistency across server restarts?**
    *A:* It writes updates synchronously to [server/data/db.json](file:///x:/solvency/server/data/db.json) on document mutations (`create`, `save`, `findByIdAndUpdate`, `findByIdAndDelete`), ensuring zero data loss without an active MongoDB connection.
25. **Q: What are the trade-offs between embedded subdocuments and referenced relationships?**
    *A:* Embedded subdocuments (like candidate `experience` in `JobApplication`) provide fast atomic reads without joins. Referenced relationships (like `jobId` in `JobApplication` pointing to `JobPosting`) prevent data duplication and allow independent querying.
26. **Q: How does `Employee.countDocuments()` differ from `Employee.find().length`?**
    *A:* `countDocuments()` executes a server-side index count returning a lightweight integer, whereas `find().length` would hydrate every employee document into server memory before counting.
27. **Q: What is the purpose of the `profileUpdated` boolean flag in `Employee.js`?**
    *A:* It tracks whether a newly provisioned employee has completed their mandatory initial profile setup (address, phone, DOB), enabling the system to display reminders or onboarding gates.
28. **Q: How does regex search indexing work in `employeeController.getAllEmployees`?**
    *A:* It constructs an `$or` query array containing `{ field: { $regex: search, $options: 'i' } }`, matching case-insensitively across `employeeId`, `firstName`, `lastName`, and `email`.
29. **Q: Why are timestamps (`createdAt`, `updatedAt`) enabled on Mongoose schemas?**
    *A:* Setting `{ timestamps: true }` automatically manages ISO date fields on creation and mutation, providing an immutable audit trail for legal compliance and sorting.
30. **Q: How are soft deletes different from hard deletes, and how is deletion implemented here?**
    *A:* Soft deletes flag records as inactive (`status: 'InActive'`), preserving history. Hard deletes remove records permanently. In this project, `AdminEmployees` executes a hard delete (`findByIdAndDelete`) along with cascading timesheet cleanup, protected by textual confirmation.

---

### 4. Twenty (20) Project-Specific Viva Questions & Detailed Answers

1. **Q: What specific business operations are handled by `frontend-website` vs `client`?**
   *A:* `frontend-website` manages corporate marketing, service showcases, public job listings, candidate job applications, and general contact inquiries. `client` manages internal operations: daily employee timesheets, calendar holiday enforcement, admin payroll reports, and candidate evaluation in the ATS.
2. **Q: How does the system prevent employees from billing hours on corporate holidays?**
   *A:* When an employee selects a calendar date, the frontend checks if that date exists in the loaded holiday list. If submitted anyway, the backend `submitTimesheet` controller queries the `Holiday` collection and rejects the request with HTTP 400.
3. **Q: Where are resumes stored when a candidate applies through the Careers page?**
   *A:* They are processed by Multer in `careers.js` and stored at `server/uploads/applications/[timestamp-random].[ext]`. The relative path is saved in the `JobApplication` record as `resumeUrl`.
4. **Q: What happens if an administrator creates a new job posting?**
   *A:* A `JobPosting` document is created with `isActive: true`. It immediately appears on the public website's career listings page (`/careers/jobs`), where candidates can view requirements and launch the application wizard.
5. **Q: Explain the candidate workflow stages in the Admin ATS.**
   *A:* Applications begin as `Pending`. An admin reviews the resume and updates the status to `Reviewed`, then `Interview`, and ultimately `Hired` or `Rejected`. Each status change is tracked via `PUT /api/careers/applications/:id/status`.
6. **Q: How does the contact form on `http://localhost:3000/contact` notify administrators?**
   *A:* Submitting the contact form dispatches `POST /api/messages`. This creates a `Message` document with `isRead: false`. In the Admin Portal, `AdminInbox.jsx` queries `/api/messages`, displaying an unread counter badge and enabling the admin to read and manage inquiries.
7. **Q: Why does the Admin Employees view require typing "DELETE <NAME>" to delete an employee?**
   *A:* To eliminate accidental workforce deletions. Deleting an employee permanently removes their profile and historical timesheets; requiring explicit uppercase confirmation prevents unintended clicks.
8. **Q: How does the Monthly Trend Chart in `EmployeeDashboard.jsx` map database records into 12 calendar months?**
   *A:* `timesheetController.getEmployeeStats` queries entries for the current year, extracts `new Date(entry.date).getMonth() + 1`, and accumulates `workingHours` into an integer array indexed 0 to 11 (Jan–Dec).
9. **Q: What is the purpose of `MonthlyWorkingHours` and who controls it?**
   *A:* It defines the expected billing hours for each calendar month. Administrators configure and override this value in `AdminHolidays.jsx`. Employees see it as the benchmark target in their timesheet progress bar.
10. **Q: How does the application support both plain-text demo credentials and secure bcrypt hashes?**
    *A:* In `localDb.js`, `doc.comparePassword` checks for exact matches against demo account constants, and then delegates to `bcrypt.compare` for encrypted database hashes, ensuring both test convenience and production security.
11. **Q: How does `AdminReports.jsx` format employee timesheets for client audit compliance?**
    *A:* It queries `GET /api/admin/reports` with `employeeId`, `month`, and `year`. The backend aggregates itemized entries, total hours, and days worked. The frontend presents this in a clean table with direct document links, exportable to Excel or CSV.
12. **Q: How does the role auto-detection feature resolve mismatched dropdown selections?**
    *A:* In `authController.login`, if an email is not found in the selected role's collection, the server automatically queries the other collection. If found and the password validates, it corrects the role claim in the JWT and returns the appropriate dashboard redirect.
13. **Q: What fields can an employee update in their own profile?**
    *A:* First Name, Last Name, Phone, Date of Birth, ID Number, Designation, and Current Address. They cannot alter their Employee ID, Corporate Email, or Date of Joining.
14. **Q: What information does the Top 5 Leaderboard horizontal bar chart present in `AdminDashboard.jsx`?**
    *A:* It displays the five employees with the highest lifetime hours across the organization, color-coding ranks with podium colors (Green for 1st, Blue for 2nd, Indigo for 3rd, Violet for 4th, Amber for 5th).
15. **Q: What happens if an employee uploads a proof-of-work file for a day that already has logged hours?**
    *A:* The backend identifies the existing entry for that date, attaches the new `fileUrl`, `fileName`, and `fileType`, and updates the record without overwriting the previously logged hours.
16. **Q: How does the application handle global session expiration?**
    *A:* The Axios response interceptor intercepts any HTTP 401 response, clears `token` and `user` from `localStorage`, and triggers `window.location.href = '/login'`.
17. **Q: What file types are permitted for timesheet attachments and resume uploads?**
    *A:* Multer is configured to accept PDFs, DOC, DOCX, XLS, XLSX, PPT, PPTX, common images (JPEG, PNG, WebP), and text/CSV files, with a 50MB file size ceiling.
18. **Q: How does the Day-of-Week Polar Area chart calculate employee productivity patterns?**
    *A:* It iterates over all historical timesheets, calls `new Date(date).getDay()`, and aggregates hours into an array mapping indices 1–6 and 0 (Monday through Sunday).
19. **Q: How does the legacy PHP application compare in scale to the revamped system?**
    *A:* The legacy application consisted of static HTML pages with ~3 procedural PHP scripts (`sendEmail.php`, `careerDataEmail.php`) and no database persistence. The revamped platform consists of over 30 React components, 7 backend controllers, 38 REST endpoints, and 8 database schemas.
20. **Q: What build command generates production-ready bundles for the frontend applications?**
    *A:* Executing `npm run build` runs `vite build`, producing minified, tree-shaken HTML, JavaScript, and CSS bundles in the `dist/` folder.

---

### 5. Ten (10) Challenging External Examiner Questions & Strategic Responses

1. **Q: "Why did you implement JWTs in localStorage instead of HTTP-only secure cookies, which are less vulnerable to XSS?"**
   *A:* "Storing JWTs in `localStorage` was chosen during this phase for architecture agility and decoupled multi-origin access (supporting ports 3000 and 5173 against port 5000 without complex cookie domain policies). We mitigated XSS risks by enforcing strict React JSX input escaping, applying Helmet security headers, and sanitizing user inputs. In our production roadmap, we plan to transition to HTTP-only SameSite cookies paired with short-lived tokens and refresh rotation."
2. **Q: "How does your system handle database transactions if a timesheet file upload succeeds but the database write fails?"**
   *A:* "In the current implementation, Multer writes the file to disk before the controller creates the database record. If the database write fails, an orphaned file could remain in `uploads/`. In our next sprint, we plan to wrap multipart writes in a cleanup hook: if database insertion throws an exception, `fs.unlinkSync(req.file.path)` will execute in the catch block to guarantee atomic consistency."
3. **Q: "If two employees submit timesheets concurrently, how does the backend prevent race conditions?"**
   *A:* "Node.js processes requests on a single-threaded event loop, and database-level consistency is enforced by our compound unique index `{ employeeId: 1, date: 1 }`. If concurrent requests attempt to create entries for the same employee on the same date, the database engine enforces uniqueness, rejecting the second request with a duplicate key error."
4. **Q: "Why didn't you use TypeScript across the codebase to ensure type safety?"**
   *A:* "JavaScript ES6+ was selected to prioritize rapid prototyping, legacy migration velocity, and dynamic JSON schema adaptation. We ensured data integrity through Mongoose schema constraints, explicit form validation guards, and comprehensive error handling. Migrating core interfaces to TypeScript is identified as a logical next step in our future improvements."
5. **Q: "How does the application perform if an employee logs hours over 10 years, creating thousands of entries?"**
   *A:* "Queries are indexed on `employeeId` and `date`, ensuring $O(\log N)$ lookup performance. The calendar view scopes queries to the active month (`date: { $gte: startDate, $lte: endDate }`), so it only fetches ~30 documents at a time rather than scanning the entire historical dataset."
6. **Q: "What prevents a malicious user from forging a JWT and claiming admin privileges?"**
   *A:* "JWTs are signed with HMAC-SHA256 using `JWT_SECRET`, which is stored exclusively on the server in `.env`. An attacker can decode the token payload, but any tampering with the claims invalidates the cryptographic signature, causing `jwt.verify()` to fail and return HTTP 401."
7. **Q: "Why did you build a custom local JSON database instead of requiring standard MongoDB?"**
   *A:* "We encountered network restrictions and DNS SRV failures (`querySrv ENOTFOUND`) when connecting to remote cloud MongoDB Atlas clusters in restricted evaluation environments. I engineered `localDb.js` as an architectural fallback that implements Mongoose's query interface and persists synchronously to `db.json`. This demonstrates system resilience: the application can run in fully connected cloud production or zero-dependency offline environments without code changes."
8. **Q: "How does the application scale horizontally if multiple server instances are deployed?"**
   *A:* "The Express API is completely stateless—session state is carried entirely within the JWT, not in server memory. To scale horizontally, instances can be placed behind an Nginx or AWS ALB load balancer. For file storage, the local `uploads/` directory would be replaced with an AWS S3 or Google Cloud Storage bucket."
9. **Q: "How are password resets secured against token enumeration?"**
   *A:* "Password reset tokens are generated using cryptographically strong random bytes (`crypto.randomBytes(32)`), hashed with SHA-256 before storage, and constrained to a strict 30-minute expiration window. The plaintext token is never stored in the database."
10. **Q: "What testing methodologies did you use to verify system stability?"**
    *A:* "We verified the platform through end-to-end API integration tests exercising authentication, timesheet submissions, holiday validation, and report generation using automated HTTP test scripts. We also conducted cross-browser manual testing across Chrome and Edge, verifying responsive layouts, calendar navigation, and file download flows."

---

### 6. Essential Technical Terms & Concepts Glossary

- **Stateless Authentication:** An authentication paradigm where the server does not store active session records in memory or cache. The client proves its identity on every request by presenting a cryptographically signed token (JWT).
- **Virtual DOM (VDOM):** An in-memory representation of real DOM elements maintained by React. When component state changes, React computes the diff between the previous and new VDOM trees, updating only the changed elements in the real DOM.
- **Hot Module Replacement (HMR):** A development build feature that injects updated JavaScript and CSS modules into a running browser application without triggering a full page reload, preserving component state.
- **Role-Based Access Control (RBAC):** An authorization mechanism that restricts system access based on assigned user roles (`employee`, `admin`).
- **Compound Unique Index:** A database index spanning multiple fields that enforces uniqueness across the combined values (e.g., ensuring only one timesheet entry exists per employee per date).
- **Multipart/Form-Data:** An HTTP MIME encoding type designed to transmit binary files alongside textual form data across network boundaries.
- **Aggregation Pipeline:** A multi-stage framework for data processing in document databases, allowing documents to pass through filtering, grouping, sorting, and transformation stages.
- **Cross-Origin Resource Sharing (CORS):** An HTTP-header-based security protocol that dictates which external origins are permitted to access resources on a server.
- **Bcrypt Salt Rounds:** A logarithmic work factor determining the computational cost of hashing passwords with bcrypt. A setting of 10 rounds executes $2^{10} = 1024$ hashing iterations, preventing rainbow table attacks.
- **Client-Side Synthesis:** The practice of generating file downloads (such as Excel or CSV workbooks) directly within the browser's JavaScript engine using memory buffers and Data URIs, offloading computational burden from the server.

---

## Verification & Sign-Off

This document accurately reflects the codebase as implemented in workspace `x:\solvency`. All routes, controllers, components, models, and workflows described herein have been verified against active source code.

*Document finalized and signed for Internship Project Defense.*

