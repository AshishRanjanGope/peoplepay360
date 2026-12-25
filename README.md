# <p align="center">💼 PeoplePay360 — HR & Payroll</p>

<p align="center">
  <strong>An Integrated Human Resource & Payroll Operations Platform</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Odoo%20Hackathon-National%20Finalist%20%F0%9F%8F%86-FFD700?style=for-the-badge&labelColor=714B67" alt="Odoo Hackathon National Finalist" />
</p>

<p align="center">
  <a href="https://github.com/team-distortion/peoplepay360-hr-payroll"><img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" alt="GitHub" /></a>
  <a href="https://app.excalidraw.com/l/65VNwvy7c4X/17vHpCNFjex"><img src="https://img.shields.io/badge/Excalidraw-UI%20Mockups-6965DB?style=for-the-badge&logo=excalidraw&logoColor=white" alt="Excalidraw" /></a>
  <img src="https://img.shields.io/badge/TypeScript-5.5+-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
</p>

---

### 📌 Project Overview & At a Glance
> 🏆 **Odoo Hackathon National Finalist**: PeoplePay360 is a team group project built by **Team Distortion** at the **Odoo Hackathon (September 5–6)**. **Team Distortion** is the National Finalist in this Hackathon.
>
> It eliminates HR data silos by connecting employee master records, active employment contracts, weekly working schedules, real-time attendance, and time-off balances into a deterministic, AST-powered payroll computation pipeline with audit-ready PDF generation and live analytics.

```text
  👥 Employees ──► 📜 Contracts ──► ⏰ Attendance & Time Off ──► 🧮 AST Engine ──► 📑 Payslips & Dashboard
```

---

## 🏗️ High-Level Design (HLD)

### End-to-End System Architecture

```mermaid
flowchart TD
    subgraph MasterData ["🏢 HR Master & Configuration"]
        EMP["👤 Employee Master\n(Acyclic Manager Hierarchy)"]
        CON["📜 Contracts\n(GiST Non-Overlap Ranges)"]
        SCH["📅 Working Schedules\n(Auto Weekly Minutes)"]
        DEP["🏛️ Departments"]
        STR["⚙️ Salary Structures & Rules\n(AST Formula Engine)"]
        
        DEP --> EMP
        SCH --> CON
        EMP --> CON
        STR --> CON
    end

    subgraph TimeAndLeave ["⏱️ Time & Absence Operations"]
        ATT["🕒 Attendance Punch Widget\n(IST Timezone · Late/OT Checks)"]
        TO_TYPE["🏷️ Leave Types"] --> TO_ALLOC["📊 Allocations"]
        TO_ALLOC --> TO_REQ["🏖️ Leave Requests"]
        SCH --> ATT
    end

    subgraph PayrollCore ["💳 Payroll Processing Core"]
        WIZ["🪄 2-Step Payrun Wizard\n(Scope ➜ Eligible Staff)"]
        CALC["🧮 AST Safe Formula Engine\n(28-digit Decimal · No eval)"]
        WARN["⚠️ Validation & Warnings\n(Bank Details · Punch Audits)"]
        
        WIZ --> CALC
        ATT --> CALC
        TO_REQ --> CALC
        CALC --> WARN
    end

    subgraph Outputs ["📊 Deliverables & Analytics"]
        PS["🧾 Payslip Breakdown"]
        PDF["📄 PDFKit Engine\n(SHA-256 Audit Hash)"]
        MAIL["📬 Mailpit SMTP Service"]
        DASH["📈 Real-Time Dashboard\n(Recharts Analytics · KPIs)"]
        
        WARN --> PS
        PS --> PDF
        PS --> MAIL
        PS --> DASH
    end
```

### Monorepo Structure

```text
peoplepay360-hr-payroll/
├── 🌐 apps/api/              Node.js + Express REST API (TypeScript + Prisma ORM + PostgreSQL)
├── 💻 frontend/              React 18 SPA (Vite + Tailwind CSS + shadcn/ui + Recharts)
├── 📦 packages/shared/       Shared TypeScript interfaces, Zod DTO schemas & validators
├── 🐳 docker-compose.yml     PostgreSQL 16 (Port 5433) & Mailpit (Ports 1025 / 8025)
└── 📐 context/               System specs, domain roadmaps & progress tracker
```

---

## ✨ Core Feature Highlights

| Module | Key Capabilities |
|---|---|
| **👤 Employee Hub** | Kanban & table views, smart counter buttons routing to child records, reporting hierarchy with cycle detection. |
| **📜 Contracts** | Historical tracking, period-effective resolution, PostgreSQL GiST exclusion constraint (`btree_gist`) to prevent date overlap. |
| **📅 Schedules** | Day/shift/break grid with **automatic weekly hour computation** directly from minute arithmetic. |
| **⏰ Attendance** | Navbar live-ticker punch widget, company timezone clock (`Asia/Kolkata`), break subtraction, overtime, and audit-logged manual edits. |
| **🏖️ Time Off** | Leave types (`DAY`/`HOUR`), multi-stage allocation balance approvals, and atomic deduction on request approval. |
| **🧮 Salary Engine** | Safe AST formula evaluation via `jsep` + 28-digit `Decimal` precision (zero `eval`, cycle prevention, dependency order). |
| **🪄 2-Step Payrun Wizard**| **Step 1:** Scope & Period $\to$ **Step 2:** Explicit eligible employee filter and batch creation. |
| **🧾 Payslips & PDF** | Line-by-line category breakdowns, draft watermarking, SHA-256 integrity hash, and Mailpit SMTP delivery. |
| **📈 Live Dashboard** | 5 dynamic KPI cards, Salary Cost by Department, Monthly Net Trends, and Attendance/Time Off overviews. |

---

## 🔐 Role-Based Access Control (RBAC)

| Capability | Employee | HR Manager | HR Payroll User | HR Payroll Manager | Admin |
|---|:---:|:---:|:---:|:---:|:---:|
| **Self Profile, Punch & Requests** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Employee & Department Master** | ❌ *(Own)* | ✅ | ✅ | ✅ | ✅ |
| **Contracts & Schedules** | ❌ *(Own)* | ✅ | ✅ | ✅ | ✅ |
| **Time Off Approvals & Allocations** | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Salary Structures & Rules** | ❌ | ❌ | 👁️ *(Read)* | ✅ *(Full CRUD)* | ✅ |
| **Payruns & Payslip Execution** | ❌ | ❌ | ✅ | ✅ | ✅ |
| **Payroll Dashboard Analytics** | ❌ | ❌ | ✅ | ✅ | ✅ |
| **User & Role Administration** | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## ⚡ Quickstart (Under 5 Minutes)

### Prerequisites
- **Node.js**: v18+ or v20+ LTS · **npm**: v9+ · **Docker Desktop**: Running

### 1. Clone & Install
```bash
git clone https://github.com/team-distortion/peoplepay360-hr-payroll.git
cd peoplepay360-hr-payroll
npm install
```

### 2. Environment Setup
> [!NOTE]
> PostgreSQL runs on host port **`5433`** (`5433:5432`) to prevent native PostgreSQL conflicts. Copy `.env` to both root and `apps/api/.env`.

```bash
# Create .env in root and apps/api/
cat << 'EOF' > .env
NODE_ENV=development
API_PORT=4000
DATABASE_URL=postgresql://peoplepay360:peoplepay360@localhost:5433/peoplepay360?schema=public
SESSION_SECRET=dev-session-secret-peoplepay360-super-secure-key-at-least-64-characters-long
CLIENT_ORIGIN=http://localhost:5173
COMPANY_NAME=OXP Pvt Ltd
COMPANY_CURRENCY=INR
COMPANY_TIMEZONE=Asia/Kolkata
SMTP_HOST=localhost
SMTP_PORT=1025
EOF

cp .env apps/api/.env
```

### 3. Start Database & Seed
```bash
npm run db:up                                  # 1. Start PostgreSQL (5433) & Mailpit (8025)
npm run build --workspace=packages/shared       # 2. Build shared TS contracts
npm run prisma:migrate                         # 3. Apply database migrations
npm run db:seed                                # 4. Seed initial demo data
```

### 4. Run Application
Run backend and frontend in separate terminals:
```bash
npm run dev:api    # Terminal 1: Backend API -> http://localhost:4000
npm run dev:web    # Terminal 2: Frontend UI  -> http://localhost:5173
```

---

## 🔑 Demo User Accounts

> **Universal Password:** `PeoplePay360DevPass!`

| Role | Email | Best For Testing |
|---|---|---|
| **Admin** | `admin@peoplepay360.dev` | User management (`/admin/users`), full system control |
| **HR Payroll Manager** | `payroll.manager@peoplepay360.dev` | Salary formulas CRUD, full Payrun lifecycle & approvals |
| **HR Payroll User** | `payroll.user@peoplepay360.dev` | Payrun 2-step wizard, warnings review, dashboard metrics |
| **HR Manager** | `hr.manager@peoplepay360.dev` | Employee CRUD, contract creation, leave balance approvals |
| **Employee** | `employee@peoplepay360.dev` | Self portal, live punch widget in navbar, leave requests |
| **Employee 2** | `employee2@peoplepay360.dev` | Neha Joshi, available after `npm run db:demo` |

### Hosting the interactive demo

**Every visitor can sign in as an administrator and change data.** Use a dedicated disposable database, a separate session secret, and a test mail sink. Never point the demo at real employee records or live email delivery. Disabling the picker does not revoke existing sessions or remove seeded credentials.

1. Set `DEMO_MODE=true` for the API and demo seed. The default is off. Supply the same `DATABASE_URL` and optional `DEV_SEED_PASSWORD` to both seeds and the API through the process environment.
2. For a fresh database run `npm ci`, `npm run prisma:generate`, `npm run build --workspace=packages/shared`, and `npm exec --workspace=apps/api -- prisma migrate deploy`.
3. Run `npm run db:seed` once for the base fixtures. In production set `ALLOW_DEV_SEED=true` for this command only. This command resets the base demo accounts. On an existing base demo database skip this step.
4. Run `npm run db:demo` from the repository root. It adds 18 staff, six monthly payruns and related records in a single transaction. It skips the import if Employee 2 already exists.
5. Run `npm run build` and `npm run start --workspace=apps/api`. Serve `frontend/dist` with SPA fallback to index.html. Route `/api` to the API on the same HTTPS origin and set `CLIENT_ORIGIN` to that origin. Set `NODE_ENV=production` and a unique `SESSION_SECRET` of at least 32 characters. Set `TRUST_PROXY=true` only if the API is reachable exclusively through one trusted reverse proxy that overwrites X-Forwarded-Proto.

Select **Demo login** and choose a role. Managers see June through November 2026 by default. Employees open their own profiles.

---

## 🛠️ Developer Reference

<details>
<summary><strong>🔍 Click to expand API Endpoints & Testing commands</strong></summary>

### Key API Endpoints (`/api/v1`)
- **Auth**: `POST /auth/login` · `GET /auth/me` · `POST /auth/logout`
- **Employees**: `GET, POST /employees` · `GET, PUT /employees/:id`
- **Contracts**: `GET, POST /contracts` · `GET /contracts/selectors/salary-structures`
- **Schedules**: `GET, POST /schedules` · `GET, PUT /schedules/:id`
- **Attendance**: `GET /attendance/me/today` · `POST /attendance/me/check-in` · `POST /attendance/me/check-out`
- **Time Off**: `GET, POST /time-off/types` · `GET, POST /time-off/allocations` · `POST /time-off/requests`
- **Payroll Config**: `GET, POST /payroll/structures` · `GET, POST /payroll/rules`
- **Payrun Engine**: `POST /payroll/payruns/eligibility` · `POST /payroll/payruns` · `POST /payroll/payruns/:id/compute` · `POST /payroll/payruns/:id/validate` · `POST /payroll/payruns/:id/mark-paid`
- **Payslips**: `GET /payroll/payslips` · `GET /payroll/payslips/:id` · `GET /payroll/payslips/:id/pdf`

### Test Commands
```bash
npm test            # Run 200+ Vitest unit & integration tests
npm run typecheck   # Typecheck all workspaces (tsc --noEmit)
npm run build       # Production build
```

### Local Utilities
- **Mailpit Web UI**: [http://localhost:8025](http://localhost:8025) (Inspect generated payslip emails)
- **Prisma Studio**: `npm run prisma:studio` $\to$ [http://localhost:5555](http://localhost:5555)
</details>

---

## 👥 Team & Hackathon Recognition

- **Team**: **Team Distortion**
- **Event**: **Odoo Hackathon (September 5–6)**
- **Achievement**: 🏆 **National Finalist**
- **Repository**: [https://github.com/team-distortion/peoplepay360-hr-payroll](https://github.com/team-distortion/peoplepay360-hr-payroll)
- **Interactive UI Mockups**: [Excalidraw Design Board](https://app.excalidraw.com/l/65VNwvy7c4X/17vHpCNFjex)
- **License**: MIT
