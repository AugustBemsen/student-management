export const MAJORS = [
  "Computer Science",
  "Mechanical Engineering",
  "Electrical Engineering",
  "Mathematics",
  "Civil Engineering",
  "Business Administration",
  "Economics",
  "Biology",
  "Physics",
  "Chemistry",
] as const;

export type Major = (typeof MAJORS)[number];

export const GPA_FILTERS = [
  { value: "all", label: "All GPA" },
  { value: "high", label: "3.7 - 4.0" },
  { value: "mid", label: "3.0 - 3.69" },
  { value: "low", label: "Below 3.0" },
] as const;

export type GpaFilter = (typeof GPA_FILTERS)[number]["value"];
