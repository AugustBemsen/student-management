/**
 * Student entity type definitions.
 * Single source of truth for all student-related data structures.
 */

import type { StudentFormInput, StudentInput } from "@/lib/validation";

export interface Student {
  id: string;
  name: string;
  registrationNumber: string;
  major: string;
  dob: string;
  gpa: number;
}

export type CreateStudentInput = StudentInput;
export type UpdateStudentInput = Partial<CreateStudentInput>;

export type StudentFormData = StudentFormInput;

export type ValidationErrors = Partial<Record<keyof StudentFormData, string>>;
