import type { NextApiRequest, NextApiResponse } from "next";
import { db } from "@/lib/db";
import { validateStudentForm, hasErrors, formDataToStudentInput } from "@/lib/validation";
import type { Student, StudentFormData } from "@/types/student";

type ApiResponse =
  | Student[]
  | Student
  | { error: string }
  | { errors: Record<string, string> };

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    case "POST":
      return handlePost(req, res);
    default:
      res.setHeader("Allow", ["GET", "POST"]);
      return res.status(405).json({ error: `Method ${req.method} not allowed` });
  }
}

function handleGet(_req: NextApiRequest, res: NextApiResponse<Student[]>) {
  const students = db.getAll();
  return res.status(200).json(students);
}

function handlePost(
  req: NextApiRequest,
  res: NextApiResponse<Student | { errors: Record<string, string> } | { error: string }>
) {
  const body = req.body as StudentFormData;

  // Server-side validation
  const errors = validateStudentForm(body);
  if (hasErrors(errors)) {
    return res.status(400).json({ errors: errors as Record<string, string> });
  }

  const input = formDataToStudentInput(body);
  const student = db.create(input);
  return res.status(201).json(student);
}
