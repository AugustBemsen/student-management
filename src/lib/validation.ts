import { z, type ZodError } from "zod";
import { MAJORS } from "@/lib/majors";

const GPA_MIN = 0;
const GPA_MAX = 4;

const isValidDateString = (value: string): boolean => {
  const date = new Date(value);
  return !Number.isNaN(date.getTime());
};

const isNotFutureDate = (value: string): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const inputDate = new Date(value);
  return inputDate <= today;
};

export const studentInputSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  registrationNumber: z
    .string()
    .trim()
    .regex(/^\d{5,}$/, "Registration number must be at least 5 digits."),
  major: z
    .string()
    .min(1, "Major is required.")
    .refine(
      (value) => MAJORS.includes(value as (typeof MAJORS)[number]),
      "Please select a valid major."
    ),
  dob: z
    .string()
    .min(1, "Date of birth is required.")
    .refine(isValidDateString, "Invalid date format.")
    .refine(isNotFutureDate, "Date of birth cannot be in the future."),
  gpa: z.coerce.number().min(GPA_MIN, `GPA must be between ${GPA_MIN} and ${GPA_MAX}.`).max(GPA_MAX, `GPA must be between ${GPA_MIN} and ${GPA_MAX}.`),
});

export const studentFormSchema = studentInputSchema.extend({
  gpa: z
    .string()
    .min(1, "GPA is required.")
    .refine((value) => !Number.isNaN(Number(value)), "GPA must be a valid number.")
    .refine((value) => Number(value) >= GPA_MIN && Number(value) <= GPA_MAX, `GPA must be between ${GPA_MIN} and ${GPA_MAX}.`),
});

export type StudentInput = z.infer<typeof studentInputSchema>;
export type StudentFormInput = z.infer<typeof studentFormSchema>;

export function formToStudentInput(data: StudentFormInput): StudentInput {
  return {
    name: data.name.trim(),
    registrationNumber: data.registrationNumber.trim(),
    major: data.major.trim(),
    dob: data.dob,
    gpa: Number(data.gpa),
  };
}

export function zodErrorsToFieldErrors(error: ZodError): Record<string, string> {
  return error.issues.reduce<Record<string, string>>((acc, issue) => {
    const path = issue.path[0];
    if (typeof path === "string") {
      acc[path] = issue.message;
    }
    return acc;
  }, {});
}
