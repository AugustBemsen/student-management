import type { NextApiRequest, NextApiResponse } from "next";
import { db } from "@/lib/db";
import { requireApiAuth } from "@/lib/auth";
import {
  formToStudentInput,
  studentFormSchema,
  zodErrorsToFieldErrors,
} from "@/lib/validation";
import type { Student } from "@/types/student";

type ApiResponse =
  | Student
  | { error: string }
  | { errors: Record<string, string> }
  | { message: string };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  const isAuthorized = await requireApiAuth(req, res);
  if (!isAuthorized) {
    return;
  }

  const { id } = req.query;

  if (typeof id !== "string") {
    return res.status(400).json({ error: "Invalid student ID" });
  }

  switch (req.method) {
    case "GET":
      return handleGet(id, res);
    case "PUT":
      return handlePut(id, req, res);
    case "DELETE":
      return handleDelete(id, res);
    default:
      res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
      return res.status(405).json({ error: `Method ${req.method} not allowed` });
  }
}

function handleGet(id: string, res: NextApiResponse<Student | { error: string }>) {
  const student = db.getById(id);
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }
  return res.status(200).json(student);
}

function handlePut(
  id: string,
  req: NextApiRequest,
  res: NextApiResponse<Student | { errors: Record<string, string> } | { error: string }>
) {
  const existing = db.getById(id);
  if (!existing) {
    return res.status(404).json({ error: "Student not found" });
  }

  const parsed = studentFormSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ errors: zodErrorsToFieldErrors(parsed.error) });
  }

  const input = formToStudentInput(parsed.data);
  const updated = db.update(id, input);

  if (!updated) {
    return res.status(404).json({ error: "Student not found" });
  }

  return res.status(200).json(updated);
}

function handleDelete(id: string, res: NextApiResponse<{ message: string } | { error: string }>) {
  const deleted = db.delete(id);
  if (!deleted) {
    return res.status(404).json({ error: "Student not found" });
  }
  return res.status(200).json({ message: "Student deleted successfully" });
}
