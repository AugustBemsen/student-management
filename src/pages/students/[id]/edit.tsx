import { GetServerSideProps, InferGetServerSidePropsType } from "next";
import { Heading, Text, Button } from "@chakra-ui/react";
import NextLink from "next/link";
import Layout from "@/components/Layout";
import StudentForm from "@/components/StudentForm";
import { db } from "@/lib/db";
import type { Student } from "@/types/student";

interface EditStudentProps {
  student: Student;
}

export const getServerSideProps: GetServerSideProps<EditStudentProps> = async (context) => {
  const { id } = context.params as { id: string };
  const student = db.getById(id);

  if (!student) {
    return { notFound: true };
  }

  return { props: { student } };
};

export default function EditStudentPage({
  student,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <Layout title={`Edit ${student.name} | Student Management`}>
      <Button as={NextLink} href={`/students/${student.id}`} variant="ghost" size="sm" mb={4}>
        &larr; Back to Profile
      </Button>
      <Heading size="lg" mb={2}>
        Edit Student
      </Heading>
      <Text color="gray.500" mb={6}>
        Update the information for {student.name}.
      </Text>
      <StudentForm initialData={student} isEdit />
    </Layout>
  );
}
