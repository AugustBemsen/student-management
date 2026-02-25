/**
 * Shared validation logic for student form data.
 * Used on both client-side (form) and server-side (API routes).
 */

import type { StudentFormData, ValidationErrors, CreateStudentInput } from "@/types/student";

const GPA_MIN = 0.0;
const GPA_MAX = 4.0;

export function validateStudentForm(data: StudentFormData): ValidationErrors {
  const errors: ValidationErrors = {};

  // Name: required, min 2 characters
  if (!data.name.trim()) {
    errors.name = "Name is required.";
  } else if (data.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  // Registration Number: required, numeric, min 5 digits
  if (!data.registrationNumber.trim()) {
    errors.registrationNumber = "Registration number is required.";
  } else if (!/^\d{5,}$/.test(data.registrationNumber.trim())) {
    errors.registrationNumber = "Registration number must be at least 5 digits.";
  }

  // Major: required
  if (!data.major.trim()) {
    errors.major = "Major is required.";
  }

  // Date of Birth: required, valid date, not in the future
  if (!data.dob) {
    errors.dob = "Date of birth is required.";
  } else {
    const dobDate = new Date(data.dob);
    if (isNaN(dobDate.getTime())) {
      errors.dob = "Invalid date format.";
    } else if (dobDate > new Date()) {
      errors.dob = "Date of birth cannot be in the future.";
    }
  }

  // GPA: required, number between 0.0 and 4.0
  if (!data.gpa && data.gpa !== "0") {
    errors.gpa = "GPA is required.";
  } else {
    const gpaNum = parseFloat(data.gpa);
    if (isNaN(gpaNum)) {
      errors.gpa = "GPA must be a valid number.";
    } else if (gpaNum < GPA_MIN || gpaNum > GPA_MAX) {
      errors.gpa = `GPA must be between ${GPA_MIN} and ${GPA_MAX}.`;
    }
  }

  return errors;
}

export function hasErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function formDataToStudentInput(data: StudentFormData): CreateStudentInput {
  return {
    name: data.name.trim(),
    registrationNumber: data.registrationNumber.trim(),
    major: data.major.trim(),
    dob: data.dob,
    gpa: parseFloat(data.gpa),
  };
}
