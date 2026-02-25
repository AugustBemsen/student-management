import { GetServerSideProps, InferGetServerSidePropsType } from "next";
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
} from "@chakra-ui/react";
import { useRef, useState } from "react";
import Layout from "@/components/Layout";
import { db } from "@/lib/db";
import type { Student } from "@/types/student";

interface StudentDetailProps {
  student: Student;
}

export const getServerSideProps: GetServerSideProps<StudentDetailProps> = async (context) => {
  const { id } = context.params as { id: string };
  const student = db.getById(id);

  if (!student) {
    return { notFound: true };
  }

  return { props: { student } };
};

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
      const res = await fetch(`/api/students/${student.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete student");
      }

      toast({
        title: "Student deleted",
        description: `${student.name} has been removed.`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      router.push("/students");
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to delete student.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsDeleting(false);
      onClose();
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getGpaBadgeColor = (gpa: number): string => {
    if (gpa >= 3.7) return "green";
    if (gpa >= 3.0) return "blue";
    if (gpa >= 2.0) return "yellow";
    return "red";
  };

  return (
    <Layout title={`${student.name} | Student Management`}>
      <Box mb={6}>
        <Button
          as={NextLink}
          href="/students"
          variant="ghost"
          size="sm"
          mb={4}
        >
          &larr; Back to Students
        </Button>

        <Box bg="white" p={8} borderRadius="lg" shadow="sm">
          <HStack justify="space-between" align="start" mb={6} flexWrap="wrap" gap={4}>
            <VStack align="start" spacing={1}>
              <Heading size="lg">{student.name}</Heading>
              <Text color="gray.500" fontFamily="mono">
                {student.registrationNumber}
              </Text>
            </VStack>
            <HStack spacing={3}>
              <Button
                as={NextLink}
                href={`/students/${student.id}/edit`}
                colorScheme="blue"
                variant="outline"
              >
                Edit
              </Button>
              <Button colorScheme="red" variant="outline" onClick={onOpen}>
                Delete
              </Button>
            </HStack>
          </HStack>

          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
            <InfoField label="Major" value={student.major} />
            <InfoField label="Date of Birth" value={formatDate(student.dob)} />
            <InfoField
              label="GPA"
              value={
                <Badge colorScheme={getGpaBadgeColor(student.gpa)} fontSize="md" px={3} py={1}>
                  {student.gpa.toFixed(2)}
                </Badge>
              }
            />
            <InfoField label="Student ID" value={student.id} />
          </SimpleGrid>
        </Box>
      </Box>

      {/* Delete Confirmation Dialog */}
      <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose}>
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Delete Student
            </AlertDialogHeader>
            <AlertDialogBody>
              Are you sure you want to delete <strong>{student.name}</strong>? This action cannot be
              undone.
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onClose}>
                Cancel
              </Button>
              <Button
                colorScheme="red"
                onClick={handleDelete}
                isLoading={isDeleting}
                ml={3}
              >
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Layout>
  );
}

function InfoField({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Box>
      <Text fontSize="sm" fontWeight="semibold" color="gray.500" textTransform="uppercase" mb={1}>
        {label}
      </Text>
      {typeof value === "string" ? <Text fontSize="lg">{value}</Text> : value}
    </Box>
  );
}
