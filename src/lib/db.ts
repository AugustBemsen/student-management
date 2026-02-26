/**
 * In-memory database for student records.
 * Simulates a persistent store with CRUD operations.
 *
 * Note: Data resets on server restart. In production,
 * replace with a real database (e.g., PostgreSQL, MongoDB).
 */

import { v4 as uuidv4 } from "uuid";
import type { Student, CreateStudentInput, UpdateStudentInput } from "@/types/student";
import type { GpaFilter } from "@/lib/majors";

const students: Map<string, Student> = new Map();

// Seed initial data
const seedData: Student[] = [
  {
    id: "1",
    name: "John Doe",
    registrationNumber: "202401234",
    major: "Computer Science",
    dob: "2001-05-05",
    gpa: 3.8,
  },
  {
    id: "2",
    name: "Jane Smith",
    registrationNumber: "202401245",
    major: "Mechanical Engineering",
    dob: "2002-05-21",
    gpa: 3.6,
  },
  {
    id: "3",
    name: "Alice Johnson",
    registrationNumber: "202401300",
    major: "Computer Science",
    dob: "2000-11-15",
    gpa: 3.9,
  },
  {
    id: "4",
    name: "Bob Williams",
    registrationNumber: "202401312",
    major: "Electrical Engineering",
    dob: "2001-08-22",
    gpa: 3.4,
  },
  {
    id: "5",
    name: "Carol Davis",
    registrationNumber: "202401400",
    major: "Mathematics",
    dob: "2002-01-10",
    gpa: 3.7,
  },
];

seedData.forEach((s) => students.set(s.id, s));

function newestFirst(data: Student[]): Student[] {
  return [...data].reverse();
}

export const db = {
  getAll(): Student[] {
    return newestFirst(Array.from(students.values()));
  },

  getById(id: string): Student | undefined {
    return students.get(id);
  },

  create(input: CreateStudentInput): Student {
    const student: Student = { id: uuidv4(), ...input };
    students.set(student.id, student);
    return student;
  },

  update(id: string, input: UpdateStudentInput): Student | null {
    const existing = students.get(id);
    if (!existing) return null;

    const updated: Student = { ...existing, ...input };
    students.set(id, updated);
    return updated;
  },

  delete(id: string): boolean {
    return students.delete(id);
  },

  search(filters: { query?: string; major?: string; gpaFilter?: GpaFilter }): Student[] {
    const lowerQuery = filters.query?.trim().toLowerCase() ?? "";
    const major = filters.major?.trim() ?? "";
    const gpaFilter = filters.gpaFilter ?? "all";

    const filtered = Array.from(students.values()).filter((student) => {
      const queryMatch =
        !lowerQuery ||
        student.name.toLowerCase().includes(lowerQuery) ||
        student.major.toLowerCase().includes(lowerQuery) ||
        student.gpa.toString().includes(lowerQuery);

      const majorMatch = !major || student.major === major;

      const gpaMatch =
        gpaFilter === "all" ||
        (gpaFilter === "high" && student.gpa >= 3.7) ||
        (gpaFilter === "mid" && student.gpa >= 3.0 && student.gpa < 3.7) ||
        (gpaFilter === "low" && student.gpa < 3.0);

      return queryMatch && majorMatch && gpaMatch;
    });

    return newestFirst(filtered);
  },
};
