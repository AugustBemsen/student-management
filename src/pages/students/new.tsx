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
      <VStack align="stretch" spacing={5} className="dashboard-reveal">
        <Button as={NextLink} href="/students" leftIcon={<ArrowBackIcon />} variant="ghost" size="sm" w="fit-content">
          Back to Students
        </Button>

        <Box>
          <Heading size="lg" color="gray.800">Create Student</Heading>
          <Text color="gray.600" mt={1}>
            Add a new student profile to the system.
          </Text>
        </Box>

        <StudentForm />
      </VStack>
    </Layout>
  );
}
