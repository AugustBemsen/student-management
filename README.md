# Student Information Management System

A Next.js (Pages Router) Student Information Management System for viewing, adding, editing, searching, and deleting student records.

## Stack

- Next.js 14 (Pages Router)
- TypeScript (strict)
- Chakra UI + Tailwind CSS
- React Hook Form + Zod
- In-memory data store (`Map`)
- Jest + ts-jest
- Optional bonus auth: `iron-session`

## Setup

```bash
yarn install
yarn dev
```

Production:

```bash
yarn build
yarn start
```

## Requirement Checklist (Rubric Mapping)

| Requirement | Status | Route(s) | File(s) |
|---|---|---|---|
| Student list page with name, registration number, major | Implemented | `/students` | `src/pages/students/index.tsx` |
| Student detail dynamic route with full profile | Implemented | `/students/[id]` | `src/pages/students/[id]/index.tsx` |
| SSR/SSG data fetching for student pages | Implemented (SSR) | `/students`, `/students/[id]`, `/students/new`, `/students/[id]/edit` | `getServerSideProps` in each page |
| Add new student | Implemented | `/students/new` | `src/pages/students/new.tsx`, `src/components/StudentForm.tsx` |
| Edit student | Implemented | `/students/[id]/edit` | `src/pages/students/[id]/edit.tsx`, `src/components/StudentForm.tsx` |
| Delete student | Implemented | `/students/[id]` (+ list actions) | `src/pages/students/[id]/index.tsx`, `src/pages/students/index.tsx` |
| API CRUD endpoints | Implemented | `/api/students`, `/api/students/[id]` | `src/pages/api/students/index.ts`, `src/pages/api/students/[id].ts` |
| In-memory/local backend simulation | Implemented | N/A | `src/lib/db.ts` |
| TypeScript + Tailwind + Chakra UI | Implemented | App-wide | `tsconfig.json`, `tailwind.config.ts`, `_app.tsx` |

## API Contract

### `GET /api/students`
- `200`: `Student[]`
- `401`: `{ "error": "Unauthorized" }`

Supports filters:
- `q` (name/major/GPA search)
- `major`
- `gpaFilter` (`all | high | mid | low`)

### `POST /api/students`
- `201`: `Student`
- `400`: `{ "errors": Record<string, string> }`
- `401`: `{ "error": "Unauthorized" }`

### `GET /api/students/[id]`
- `200`: `Student`
- `404`: `{ "error": "Student not found" }`
- `401`: `{ "error": "Unauthorized" }`

### `PUT /api/students/[id]`
- `200`: `Student`
- `400`: `{ "errors": Record<string, string> }`
- `404`: `{ "error": "Student not found" }`
- `401`: `{ "error": "Unauthorized" }`

### `DELETE /api/students/[id]`
- `200`: `{ "message": "Student deleted successfully" }`
- `404`: `{ "error": "Student not found" }`
- `401`: `{ "error": "Unauthorized" }`

## Validation

Shared schema is used on client and server:
- `src/lib/validation.ts`

Rules include:
- Required fields
- Valid major (from whitelist)
- Date not in the future
- GPA range `0.0 - 4.0`

## System Design

### Data Flow
1. User interacts with Pages Router UI (`src/pages/students/*`).
2. UI calls API routes (`src/pages/api/students/*`) for create/update/delete and filtered reads.
3. API routes validate input with Zod and access in-memory DB (`src/lib/db.ts`).
4. SSR pages (`getServerSideProps`) fetch initial page data on the server.

### Auth Flow (Bonus)
1. User signs in at `/` via `POST /api/auth/login`.
2. Session cookie is created through `iron-session`.
3. Protected student pages use `withAuth(...)` in `getServerSideProps`.
4. Protected student API routes use `requireApiAuth(...)`.
5. Logout destroys session via `POST /api/auth/logout`.

### Module Boundaries
- `src/pages`: routes and API handlers
- `src/components`: reusable UI (layout, form, search)
- `src/lib`: db/auth/validation/business helpers
- `src/types`: domain typings
- `src/__tests__`: unit tests for validation, db, api, auth

## Bonus Features

- Search/filter by name, major, and GPA bucket
- Client and server form validation (shared Zod schema)
- Unit tests for critical modules
- Optional cookie-based authentication

## Test Coverage

- `src/__tests__/validation.test.ts`
- `src/__tests__/db.test.ts`
- `src/__tests__/api-students.test.ts`
- `src/__tests__/auth.test.ts`

## Verification

Run these exact checks:

```bash
yarn test --no-watchman
yarn lint
yarn build
```

Expected:
- All tests pass
- No lint errors
- Successful production build

## Demo Credentials (Bonus Auth)

- `admin / admin123`
- `teacher / teacher123`
