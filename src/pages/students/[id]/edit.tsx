import { type GetServerSideProps, type InferGetServerSidePropsType } from "next";
import { Heading, Text, Button, VStack, Box } from "@chakra-ui/react";
import { ArrowBackIcon } from "@chakra-ui/icons";
import NextLink from "next/link";
import Layout from "@/components/Layout";
import StudentForm from "@/components/StudentForm";
import { withAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { Student } from "@/types/student";

interface EditStudentProps {
  student: Student;
}

export const getServerSideProps: GetServerSideProps<EditStudentProps> = withAuth(async (context) => {
  const { id } = context.params as { id: string };
  const student = db.getById(id);

  if (!student) {
    return { notFound: true };
  }

  return { props: { student } };
});

export default function EditStudentPage({
  student,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <Layout title={`Edit ${student.name} | Student Management`}>
      <VStack align="stretch" spacing={5} className="animate-fadeIn">
        <Button as={NextLink} href={`/students/${student.id}`} leftIcon={<ArrowBackIcon />} variant="ghost" size="sm" className="w-fit">
          Back to Profile
        </Button>

        <Box>
          <Heading size="lg" className="text-gray-800">Edit Student</Heading>
          <Text className="text-gray-500 mt-1">
            Update record for {student.name}.
          </Text>
        </Box>

        <StudentForm initialData={student} isEdit />
      </VStack>
    </Layout>
  );
}
