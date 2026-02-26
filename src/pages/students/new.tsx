import type { GetServerSideProps } from "next";
import { Heading, Text, VStack, Button, Box } from "@chakra-ui/react";
import { ArrowBackIcon } from "@chakra-ui/icons";
import NextLink from "next/link";
import Layout from "@/components/Layout";
import StudentForm from "@/components/StudentForm";
import { withAuth } from "@/lib/auth";

export const getServerSideProps: GetServerSideProps = withAuth(async () => {
  return { props: {} };
});

export default function NewStudentPage() {
  return (
    <Layout title="Add Student | Student Management">
      <VStack align="stretch" spacing={5} className="animate-fadeIn">
        <Button as={NextLink} href="/students" leftIcon={<ArrowBackIcon />} variant="ghost" size="sm" className="w-fit">
          Back to Students
        </Button>

        <Box>
          <Heading size="lg" className="text-gray-800">Create Student</Heading>
          <Text className="text-gray-500 mt-1">
            Add a new student profile to the system.
          </Text>
        </Box>

        <StudentForm />
      </VStack>
    </Layout>
  );
}
