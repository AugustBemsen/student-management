import { useCallback, useEffect, useState } from "react";
import { localDb } from "@/lib/localDb";
import type { Student, CreateStudentInput, UpdateStudentInput } from "@/types/student";
import type { GpaFilter } from "@/lib/majors";

interface UseLocalDbReturn {
  students: Student[];
  isLoading: boolean;
  getStudent: (id: string) => Student | undefined;
  createStudent: (input: CreateStudentInput) => Student;
  updateStudent: (id: string, input: UpdateStudentInput) => Student | null;
  deleteStudent: (id: string) => boolean;
  searchStudents: (filters: { query?: string; major?: string; gpaFilter?: GpaFilter }) => Student[];
  refresh: () => void;
}

export function useLocalDb(): UseLocalDbReturn {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(() => {
    setStudents(localDb.getAll());
  }, []);

  useEffect(() => {
    refresh();
    setIsLoading(false);
  }, [refresh]);

  const getStudent = useCallback((id: string) => {
    return localDb.getById(id);
  }, []);

  const createStudent = useCallback((input: CreateStudentInput) => {
    const student = localDb.create(input);
    refresh();
    return student;
  }, [refresh]);

  const updateStudent = useCallback((id: string, input: UpdateStudentInput) => {
    const updated = localDb.update(id, input);
    if (updated) refresh();
    return updated;
  }, [refresh]);

  const deleteStudent = useCallback((id: string) => {
    const deleted = localDb.delete(id);
    if (deleted) refresh();
    return deleted;
  }, [refresh]);

  const searchStudents = useCallback((filters: { query?: string; major?: string; gpaFilter?: GpaFilter }) => {
    return localDb.search(filters);
  }, []);

  return {
    students,
    isLoading,
    getStudent,
    createStudent,
    updateStudent,
    deleteStudent,
    searchStudents,
    refresh,
  };
}
