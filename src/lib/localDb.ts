/**
 * localStorage-backed database for student records.
 * Provides CRUD + search operations with automatic persistence.
 * Falls back to in-memory storage when localStorage is unavailable (SSR).
 */

import { v4 as uuidv4 } from "uuid";
import type { Student, CreateStudentInput, UpdateStudentInput } from "@/types/student";
import type { GpaFilter } from "@/lib/majors";

const STORAGE_KEY = "sis_students";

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

function isLocalStorageAvailable(): boolean {
  try {
    const key = "__sis_test__";
    localStorage.setItem(key, "1");
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

function readStudents(): Student[] {
  if (!isLocalStorageAvailable()) return [...seedData];

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    // First load — seed localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
    return [...seedData];
  }

  try {
    return JSON.parse(raw) as Student[];
  } catch {
    return [...seedData];
  }
}

function writeStudents(students: Student[]): void {
  if (!isLocalStorageAvailable()) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

export const localDb = {
  getAll(): Student[] {
    return readStudents();
  },

  getById(id: string): Student | undefined {
    return readStudents().find((s) => s.id === id);
  },

  create(input: CreateStudentInput): Student {
    const students = readStudents();
    const student: Student = { id: uuidv4(), ...input };
    students.push(student);
    writeStudents(students);
    return student;
  },

  update(id: string, input: UpdateStudentInput): Student | null {
    const students = readStudents();
    const index = students.findIndex((s) => s.id === id);
    if (index === -1) return null;

    const updated: Student = { ...students[index]!, ...input };
    students[index] = updated;
    writeStudents(students);
    return updated;
  },

  delete(id: string): boolean {
    const students = readStudents();
    const index = students.findIndex((s) => s.id === id);
    if (index === -1) return false;

    students.splice(index, 1);
    writeStudents(students);
    return true;
  },

  search(filters: { query?: string; major?: string; gpaFilter?: GpaFilter }): Student[] {
    const lowerQuery = filters.query?.trim().toLowerCase() ?? "";
    const major = filters.major?.trim() ?? "";
    const gpaFilter = filters.gpaFilter ?? "all";

    return readStudents().filter((student) => {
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
  },
};
