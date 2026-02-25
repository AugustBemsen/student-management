/**
 * Student entity type definitions.
 * Single source of truth for all student-related data structures.
 */

export interface Student {
  id: string;
  name: string;
  registrationNumber: string;
  major: string;
  dob: string; // ISO date string (YYYY-MM-DD)
  gpa: number;
}

export type CreateStudentInput = Omit<Student, "id">;
export type UpdateStudentInput = Partial<CreateStudentInput>;

export interface StudentFormData {
  name: string;
  registrationNumber: string;
  major: string;
  dob: string;
  gpa: string; // String for form handling, parsed to number on submission
}

export type ValidationErrors = {
  [key: string]: string | undefined;
  name?: string;
  registrationNumber?: string;
  major?: string;
  dob?: string;
  gpa?: string;
};
