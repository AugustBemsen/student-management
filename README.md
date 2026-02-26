# Student Information Management System

A full-stack Student Information Management System built with **Next.js (Pages Router)**, **TypeScript**, **Tailwind CSS**, and **Chakra UI**.

## Tech Stack

- **Framework:** Next.js 14
- **Language:** TypeScript (strict config)
- **Styling:** Chakra UI + Tailwind CSS
- **Forms/Validation:** React Hook Form + Zod (shared client/server schema)
- **Authentication:** iron-session (cookie-based sessions)
- **Testing:** Jest + ts-jest
- **Data Layer:** In-memory database (`Map`-based)
- **Rendering:** SSR via `getServerSideProps`

## Setup

```bash
yarn install
yarn dev
```

Build and production run:

```bash
yarn build
yarn start
```

## Authentication

The app uses cookie-based authentication with `iron-session`. The login page is the root route (`/`).

**Demo Credentials:**

| Role    | Username  | Password     |
|---------|-----------|--------------|
| Admin   | `admin`   | `admin123`   |
| Teacher | `teacher` | `teacher123` |

- All `/students/*` pages and API routes are protected.
- Unauthenticated users are redirected to the login page.
- Sessions are stored in encrypted HTTP-only cookies.
- Sign out is available from the navigation bar.

### Auth API Routes

- `POST /api/auth/login` — Authenticate with username/password.
- `POST /api/auth/logout` — Destroy the session.

## Testing

Run the full test suite:

```bash
npx jest --no-watchman
```

**Test suites (58 tests total):**

| Suite | File | Tests | Description |
|-------|------|-------|-------------|
| Validation | `src/__tests__/validation.test.ts` | 23 | Zod schema validation for student forms and API input |
| Database | `src/__tests__/db.test.ts` | — | CRUD operations, search, and filtering on in-memory DB |
| API | `src/__tests__/api-students.test.ts` | — | Student API endpoint handlers (GET, POST, PUT, DELETE) |
| Auth | `src/__tests__/auth.test.ts` | — | Credential validation and demo user verification |

Mocks are provided for `uuid` and `iron-session` to avoid ESM/module issues in Jest.

## Implemented Requirements

1. **Student List Page (`/students`)**
- Lists all students with name, registration number, major, and GPA.
- Links each student to dynamic detail page.
- Includes debounced search/filter (name, major, GPA) via API query.
- Includes loading skeleton and empty states.

2. **Dynamic Student Detail Page (`/students/[id]`)**
- Displays full profile information:
  - Name
  - Registration Number
  - Major
  - Date of Birth
  - GPA
- Uses SSR (`getServerSideProps`).

3. **Add/Edit Student**
- `/students/new` for create.
- `/students/[id]/edit` for updates.
- Uses one reusable `StudentForm` component.
- Uses `react-hook-form` with `zodResolver`.

4. **Delete Student**
- Available on detail page with confirmation dialog.

5. **API Routes**
- `GET /api/students` — List/search students
- `POST /api/students` — Create a student
- `GET /api/students/[id]` — Get student by ID
- `PUT /api/students/[id]` — Update student
- `DELETE /api/students/[id]` — Delete student

6. **Database Integration**
- In-memory database in `src/lib/db.ts` with seeded sample data.

7. **TypeScript + Tailwind + Chakra UI**
- TypeScript strict mode enabled with additional strict compiler checks.
- Tailwind enabled via global stylesheet.
- Chakra UI used for application UI and responsiveness.

## Bonus Implemented

- **Authentication:** Cookie-based login/logout with iron-session and protected routes.
- **Unit Tests:** 58 tests across validation, database, API, and auth modules.
- **Search/Filter:** Debounced, API-backed search on student list.
- **Form Validation:** Shared Zod schema used on both client and server.
- **Dashboard UX polish:** Modernized layout, stat cards, gradients, and responsive improvements.

## Architecture Notes

- `src/lib/auth.ts`
  - Session management with `getSession()` and `getSSRSession()`.
  - `withAuth()` HOF wraps `getServerSideProps` to protect pages.
  - `validateCredentials()` checks against hardcoded demo users.
- `src/lib/validation.ts`
  - `studentFormSchema` for form payload validation.
  - `studentInputSchema` for normalized server input.
  - Shared parser/error mapping for API + UI consistency.
- `src/pages/api/students/*`
  - Server-side validation uses the same Zod schema as the form.
- `src/pages/students/index.tsx`
  - SSR initial data + debounced client search + skeleton/empty state rendering.

## Verification

- `yarn build` ✅
- `npx jest --no-watchman` ✅ (58 tests passing)
