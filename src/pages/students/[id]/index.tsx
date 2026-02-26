import { type ReactNode, useRef, useState } from "react";
import { type GetServerSideProps, type InferGetServerSidePropsType } from "next";
import { withAuth } from "@/lib/auth";
import { useRouter } from "next/router";
import NextLink from "next/link";
import {
  Box,
  Heading,
  Text,
  Badge,
  Button,
  HStack,
  VStack,
  SimpleGrid,
  useToast,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  useDisclosure,
  Stat,
  StatLabel,
  StatNumber,
  Divider,
} from "@chakra-ui/react";
import { ArrowBackIcon } from "@chakra-ui/icons";
import Layout from "@/components/Layout";
import { db } from "@/lib/db";
import type { Student } from "@/types/student";

interface StudentDetailProps {
  student: Student;
}

export const getServerSideProps: GetServerSideProps<StudentDetailProps> = withAuth(async (context) => {
  const { id } = context.params as { id: string };
  const student = db.getById(id);

  if (!student) {
    return { notFound: true };
  }

  return { props: { student } };
});

export default function StudentDetailPage({
  student,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const router = useRouter();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/students/${student.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete student");
      }

      toast({
        title: "Student deleted",
        description: `${student.name} has been removed from the system.`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      await router.push("/students");
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete student.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsDeleting(false);
      onClose();
    }
  };

  return (
    <Layout title={`${student.name} | Student Management`}>
      <VStack align="stretch" spacing={5} className="dashboard-reveal">
        <Button
          as={NextLink}
          href="/students"
          leftIcon={<ArrowBackIcon />}
          variant="ghost"
          size="sm"
          w="fit-content"
        >
          Back to Students
        </Button>

        <Box bg="white" p={{ base: 5, md: 8 }} borderRadius="xl" border="1px solid" borderColor="gray.200" boxShadow="sm">
          <HStack justify="space-between" align="start" mb={6} flexWrap="wrap" gap={4}>
            <VStack align="start" spacing={1}>
              <Heading size="lg" color="gray.800">{student.name}</Heading>
              <Text color="gray.500" fontFamily="mono">{student.registrationNumber}</Text>
            </VStack>
            <HStack spacing={3}>
              <Button as={NextLink} href={`/students/${student.id}/edit`} variant="outline">
                Edit
              </Button>
              <Button colorScheme="red" variant="outline" onClick={onOpen}>
                Delete
              </Button>
            </HStack>
          </HStack>

          <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4} mb={6}>
            <StatCard label="Major" value={student.major} />
            <StatCard label="Date of Birth" value={formatDate(student.dob)} />
            <StatCard
              label="GPA"
              value={<Badge colorScheme={getGpaBadgeColor(student.gpa)} fontSize="md" px={3} py={1}>{student.gpa.toFixed(2)}</Badge>}
            />
          </SimpleGrid>

          <Divider my={4} />

          <InfoField label="Student ID" value={student.id} />
        </Box>
      </VStack>

      <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose}>
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Delete Student
            </AlertDialogHeader>
            <AlertDialogBody>
              Are you sure you want to delete <strong>{student.name}</strong>? This action cannot be undone.
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onClose}>Cancel</Button>
              <Button colorScheme="red" onClick={handleDelete} isLoading={isDeleting} ml={3}>Delete</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Layout>
  );
}

function StatCard({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Stat border="1px solid" borderColor="gray.200" borderRadius="lg" p={4} bg="gray.50">
      <StatLabel color="gray.500">{label}</StatLabel>
      <StatNumber fontSize="lg" color="gray.800">{value}</StatNumber>
    </Stat>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Text fontSize="sm" fontWeight="semibold" color="gray.500" textTransform="uppercase" mb={1}>
        {label}
      </Text>
      <Text fontSize="md" fontFamily="mono" color="gray.800">{value}</Text>
    </Box>
  );
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getGpaBadgeColor(gpa: number): string {
  if (gpa >= 3.7) return "green";
  if (gpa >= 3.0) return "blue";
  if (gpa >= 2.0) return "yellow";
  return "red";
}
