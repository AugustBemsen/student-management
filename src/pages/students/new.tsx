import { Heading, Text } from "@chakra-ui/react";
import Layout from "@/components/Layout";
import StudentForm from "@/components/StudentForm";

export default function NewStudentPage() {
  return (
    <Layout title="Add Student | Student Management">
      <Heading size="lg" mb={2}>
        Add New Student
      </Heading>
      <Text color="gray.500" mb={6}>
        Fill in the details below to add a new student record.
      </Text>
      <StudentForm />
    </Layout>
  );
}
