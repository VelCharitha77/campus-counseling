# Campus Counseling Portal

This repository contains a role-based web app for scheduling counseling sessions, tracking visits, and sharing resources. The UI uses **Next.js**, **TypeScript**, **Tailwind CSS v4**, and **MySQL**. A neutral display name is used in the product; the default database identifier is `campus_counseling` (override with `DB_NAME`).

## Features

- **Students**: registration, dashboard, book/manage appointments, notifications, resources.
- **Counselors**: appointments, availability toggle, sessions, health records, resources.
- **Administrators**: system stats and oversight hooks.

## Tech stack

- Next.js 15 (App Router), React 19, TypeScript
- MySQL 8+ with `mysql2` connection pooling (`lib/mysql-pool.js`)
- Tailwind CSS v4, `next-themes` for light/dark/system themes
- Authentication: custom API login with JWT-oriented configuration; optional NextAuth route exists under `api/auth/[...nextauth]`

## Prerequisites

- Node.js 18+
- MySQL 8+

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment

Create `.env.local` in the project root:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=campus_counseling

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=replace-with-a-long-random-string
JWT_SECRET=replace-with-a-long-random-string
```

If `DB_NAME` is omitted, the app defaults to **`campus_counseling`**.

### 3. Initialize the database

Base schema and seed data:

```bash
node lib/db.js
```

Optional **triggers, stored procedures, and functions** (used by several API routes):

```bash
node lib/db-enhancements.js
```

Optional: verify enhancements:

```bash
node lib/test-enhancements.js
```

> **Migrating from older installs** that used `smhcss_db`: create a new database named `campus_counseling`, or set `DB_NAME` to your existing database name and re-run `lib/db.js` / `lib/db-enhancements.js` on that database.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Default admin (after `node lib/db.js`)

- **Email**: `admin@example.local`
- **Password**: `admin123`

Used only for local/demo setups—change credentials before any real deployment.

## Database design highlights

### Core tables

`DEPARTMENT`, `SPECIALIZATION`, `ADMIN`, `STUDENT`, `STUDENT_PROFILE`, `COUNSELOR`, `APPOINTMENT`, `SESSION`, `MENTAL_HEALTH_RECORD`, `TREATMENT_PLAN`, `FEEDBACK` (includes optional `appointment_id` FK for history joins), `RESOURCE`, `MESSAGE`, `NOTIFICATION`.

Tables use **InnoDB** and **utf8mb4**. Common foreign-key columns have supporting **indexes** for list/filter queries (e.g. appointments by student/counselor/date).

### Enhancement tables (created by `lib/db-enhancements.js`)

- `APPOINTMENT_HISTORY` — audit of status transitions  
- `COUNSELOR_STATS` — rolling metrics per counselor  
- `STUDENT_ACTIVITY` — engagement counters per student  

### Database objects (summary)

- **Stored procedures** (examples): `GetCounselorPerformance`, `GetStudentHistory`, `BookAppointmentWithValidation`, `CompleteAppointmentWithSession`
- **Functions** (examples): `CalculateCounselorRating`, `GetStudentSessionCount`, `IsAppointmentSlotAvailable`, `GetCounselorAvailableSlots`
- **Triggers**: maintain stats when appointments, sessions, or feedback change

For SQL syntax and examples, inspect `lib/db-enhancements.js` or query MySQL metadata:

```sql
SHOW PROCEDURE STATUS WHERE Db = DATABASE();
SHOW FUNCTION STATUS WHERE Db = DATABASE();
SHOW TRIGGERS;
```

## API surface (non-exhaustive)

- `POST /api/auth/login`, `POST /api/auth/register`
- Appointments: `/api/appointments`, `/api/appointments/student`, `/api/appointments/counselor`, `/api/appointments/validate`
- Counselors: `/api/counselors/available`, `PATCH /api/counselors/availability`
- Stats: `/api/admin/stats`, `/api/counselor/performance`, `/api/stats/functions`
- Notifications, departments, specializations, resources, mental health records — see `src/app/api/**`

## Project layout (abbreviated)

```
lib/
  db-config.js        # Shared DB name + pool options
  mysql-pool.js       # Singleton mysql2 pool for API routes
  db.js               # Base schema + sample data
  db-enhancements.js  # Procedures, functions, triggers
  database-utils.js   # Shared query helpers (auth, appointments, etc.)
scripts/
  init-db.js          # Minimal bootstrap (prefer lib/db.js)
src/
  app/                # App Router pages and API routes
  components/         # Theme provider, toggle, skip link, …
  lib/site.ts         # Site name / description constants
```

## Accessibility and UX notes

- Skip link to `#main-content` on every route via `src/components/skip-link.tsx`
- Focus-visible styles in `src/app/globals.css`
- Theme toggle persists via `next-themes` (class strategy on `<html>`)

## Production notes

- Use strong secrets for `NEXTAUTH_SECRET` and `JWT_SECRET`.
- Place MySQL behind proper credentials and TLS as required by your institution.
- This app is **not** an emergency service; the landing page includes a crisis disclaimer.

---

**Package name**: `campus-counseling-portal` (npm field in `package.json`).
