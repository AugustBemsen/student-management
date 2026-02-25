# Student Information Management System

A full-stack Student Information Management System built with **Next.js (Pages Router)**, **TypeScript**, **Tailwind CSS**, and **Chakra UI**.

## Tech Stack

- **Framework:** Next.js 14
- **Language:** TypeScript (strict config)
- **Styling:** Chakra UI + Tailwind CSS
- **Forms/Validation:** React Hook Form + Zod (shared client/server schema)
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
- `GET /api/students`
- `POST /api/students`
- `GET /api/students/[id]`
- `PUT /api/students/[id]`
- `DELETE /api/students/[id]`

6. **Database Integration**
- In-memory database in `src/lib/db.ts` with seeded sample data.

7. **TypeScript + Tailwind + Chakra UI**
- TypeScript strict mode enabled with additional strict compiler checks.
- Tailwind enabled via global stylesheet.
- Chakra UI used for application UI and responsiveness.

## Bonus Implemented

- **Search/Filter:** Debounced, API-backed search on student list.
- **Form Validation:** Shared Zod schema used on both client and server.
- **Dashboard UX polish:** Modernized layout, stat cards, gradients, and responsive improvements.

## Architecture Notes

- `src/lib/validation.ts`
  - `studentFormSchema` for form payload validation.
  - `studentInputSchema` for normalized server input.
  - Shared parser/error mapping for API + UI consistency.
- `src/pages/api/students/*`
  - Server-side validation uses the same Zod schema as the form.
- `src/pages/students/index.tsx`
  - SSR initial data + debounced client search + skeleton/empty state rendering.

## Verification

Executed in this environment:

- `yarn lint` ✅
- `yarn build` ✅

Note: `react-doctor` could not run due blocked npm registry access in this environment.
