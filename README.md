# Student Information Management System

A full-stack Student Information Management System built with **Next.js**, **TypeScript**, **Tailwind CSS**, and **Chakra UI**. Supports full CRUD operations for managing student records with server-side rendering, API routes, form validation, and search/filter capabilities.

## Tech Stack

- **Framework:** Next.js 14 (Pages Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + Chakra UI v2
- **Data Layer:** In-memory database (Map-based)
- **Rendering:** Server-Side Rendering (SSR) via `getServerSideProps`

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm (comes with Node.js)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd student-management

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to the student list page.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── components/
│   ├── Layout.tsx          # Shared layout with navigation
│   ├── SearchBar.tsx       # Reusable search/filter component
│   └── StudentForm.tsx     # Reusable form for add/edit operations
├── lib/
│   ├── db.ts               # In-memory database with CRUD operations
│   └── validation.ts       # Shared validation logic (client + server)
├── pages/
│   ├── api/
│   │   └── students/
│   │       ├── index.ts    # GET /api/students, POST /api/students
│   │       └── [id].ts     # GET/PUT/DELETE /api/students/:id
│   ├── students/
│   │   ├── index.tsx       # Student list page (SSR)
│   │   ├── new.tsx         # Add student form page
│   │   └── [id]/
│   │       ├── index.tsx   # Student detail page (SSR)
│   │       └── edit.tsx    # Edit student form page (SSR)
│   ├── _app.tsx            # App wrapper with ChakraProvider
│   └── index.tsx           # Root redirect to /students
├── types/
│   └── student.ts          # TypeScript type definitions
└── styles/
    └── globals.css         # Tailwind CSS imports
```

## Features

### Core Functionality

1. **Student List (`/students`)** — Displays all students in a table with name, registration number, major, and GPA. Each student links to their detail page.

2. **Student Detail (`/students/[id]`)** — Shows the full student profile (name, registration number, major, date of birth, GPA). Includes edit and delete actions with a confirmation dialog for deletion.

3. **Add Student (`/students/new`)** — Form to create a new student record with client-side and server-side validation.

4. **Edit Student (`/students/[id]/edit`)** — Pre-populated form for updating an existing student's information.

5. **Delete Student** — Available on the detail page with a confirmation dialog to prevent accidental deletions.

### API Endpoints

| Method   | Endpoint              | Description                |
| -------- | --------------------- | -------------------------- |
| `GET`    | `/api/students`       | Fetch all students         |
| `POST`   | `/api/students`       | Add a new student          |
| `GET`    | `/api/students/[id]`  | Fetch a single student     |
| `PUT`    | `/api/students/[id]`  | Update a student's details |
| `DELETE` | `/api/students/[id]`  | Delete a student           |

### Bonus Features

- **Search/Filter** — Real-time client-side filtering by name, major, or GPA on the student list page.
- **Form Validation** — Both client-side (instant feedback) and server-side (API-level) validation for all form fields including required fields, valid GPA range (0.0–4.0), valid date, and registration number format.

## Development Approach

### Architecture Decisions

- **Pages Router with SSR** — Used `getServerSideProps` for the student list and detail pages to ensure fresh data on every request, critical for a data management system.
- **Separation of Concerns** — Database logic (`lib/db.ts`), validation (`lib/validation.ts`), types (`types/student.ts`), UI components (`components/`), and pages are all cleanly separated.
- **Shared Validation** — The same validation function runs on both client and server to ensure consistency and prevent invalid data even if client validation is bypassed.
- **In-Memory Database** — Uses a `Map`-based store seeded with sample data. Easily replaceable with a real database by swapping the `db` module.
- **Reusable Components** — `StudentForm` handles both add and edit modes via props, avoiding code duplication. `Layout` provides consistent navigation across all pages.

### Design Patterns

- **Single Responsibility** — Each module has one clear purpose.
- **DRY (Don't Repeat Yourself)** — Shared form component, shared validation, shared types.
- **Type Safety** — Full TypeScript coverage with strict mode enabled.
- **Optimistic UX** — Toast notifications for success/error states, loading indicators on form submission, confirmation dialogs for destructive actions.

## Notes

- The in-memory database resets when the server restarts. This is by design for the scope of this exercise.
- The app is pre-seeded with 5 sample student records for demonstration purposes.
