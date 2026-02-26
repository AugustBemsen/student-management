import type { NextApiRequest, NextApiResponse } from "next";
import { db } from "@/lib/db";
import { requireApiAuth } from "@/lib/auth";
import {
  formToStudentInput,
  studentFormSchema,
  zodErrorsToFieldErrors,
} from "@/lib/validation";
import { GPA_FILTERS } from "@/lib/majors";
import type { GpaFilter } from "@/lib/majors";
import type { Student } from "@/types/student";

type ApiResponse =
  | Student[]
  | Student
  | { error: string }
  | { errors: Record<string, string> };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  const isAuthorized = await requireApiAuth(req, res);
  if (!isAuthorized) {
    return;
  }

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

function handleGet(req: NextApiRequest, res: NextApiResponse<Student[]>) {
  const query = typeof req.query.q === "string" ? req.query.q : "";
  const major = typeof req.query.major === "string" ? req.query.major : "";
  const gpaFilterCandidate = typeof req.query.gpaFilter === "string" ? req.query.gpaFilter : "all";
  const gpaFilterValues = new Set<GpaFilter>(GPA_FILTERS.map((filter) => filter.value));
  const gpaFilter = gpaFilterValues.has(gpaFilterCandidate as GpaFilter)
    ? (gpaFilterCandidate as GpaFilter)
    : "all";

  const students =
    query || major || gpaFilter !== "all"
      ? db.search({ query, major, gpaFilter })
      : db.getAll();
  return res.status(200).json(students);
}

function handlePost(
  req: NextApiRequest,
  res: NextApiResponse<Student | { errors: Record<string, string> }>
) {
  const parsed = studentFormSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ errors: zodErrorsToFieldErrors(parsed.error) });
  }

  const input = formToStudentInput(parsed.data);
  const student = db.create(input);
  return res.status(201).json(student);
}
