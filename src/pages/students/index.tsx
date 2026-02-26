import { useEffect, useMemo, useRef, useState } from "react";
import { type GetServerSideProps, type InferGetServerSidePropsType } from "next";
import NextLink from "next/link";
import { withAuth } from "@/lib/auth";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Badge,
  Box,
  Button,
  Grid,
  GridItem,
  Heading,
  HStack,
  IconButton,
  Select,
  Skeleton,
  SkeletonText,
  Stat,
  StatLabel,
  StatNumber,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tooltip,
  Tr,
  VStack,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { DeleteIcon, EditIcon, ViewIcon } from "@chakra-ui/icons";
import Layout from "@/components/Layout";
import SearchBar from "@/components/SearchBar";
import { db } from "@/lib/db";
import { GPA_FILTERS, MAJORS, type GpaFilter } from "@/lib/majors";
import type { Student } from "@/types/student";

interface StudentListProps {
  students: Student[];
}

export const getServerSideProps: GetServerSideProps<StudentListProps> = withAuth(async () => {
  const students = db.getAll();
  return { props: { students } };
});

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [delay, value]);

  return debouncedValue;
}

export default function StudentListPage({
  students,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [majorFilter, setMajorFilter] = useState("");
  const [gpaFilter, setGpaFilter] = useState<GpaFilter>("all");
  const [visibleStudents, setVisibleStudents] = useState(students);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  const debouncedQuery = useDebouncedValue(searchQuery, 350);
  const hasFilters = Boolean(searchQuery || majorFilter || gpaFilter !== "all");

  useEffect(() => {
    const controller = new AbortController();

    const loadStudents = async () => {
      try {
        setIsSearching(true);
        const params = new URLSearchParams();
        if (debouncedQuery.trim()) params.set("q", debouncedQuery.trim());
        if (majorFilter) params.set("major", majorFilter);
        if (gpaFilter !== "all") params.set("gpaFilter", gpaFilter);

        const queryString = params.toString();
        const response = await fetch(`/api/students${queryString ? `?${queryString}` : ""}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch students.");
        }

        const data = (await response.json()) as Student[];
        setVisibleStudents(data);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          setVisibleStudents([]);
        }
      } finally {
        setIsSearching(false);
      }
    };

    void loadStudents();

    return () => {
      controller.abort();
    };
  }, [debouncedQuery, majorFilter, gpaFilter]);

  const topPerformer = useMemo(
    () =>
      visibleStudents.reduce<Student | null>((acc, current) => {
        if (!acc || current.gpa > acc.gpa) return current;
        return acc;
      }, null),
    [visibleStudents]
  );

  const gpaAverage = useMemo(() => {
    if (visibleStudents.length === 0) return 0;
    const total = visibleStudents.reduce((sum, student) => sum + student.gpa, 0);
    return total / visibleStudents.length;
  }, [visibleStudents]);

  const openDelete = (student: Student) => {
    setSelectedStudent(student);
    onOpen();
  };

  const closeDelete = () => {
    setSelectedStudent(null);
    onClose();
  };

  const handleDelete = async () => {
    if (!selectedStudent) return;

    try {
      setIsDeleting(true);
      const response = await fetch(`/api/students/${selectedStudent.id}`, { method: "DELETE" });

      if (!response.ok) {
        throw new Error("Failed to delete student");
      }

      setVisibleStudents((prev) => prev.filter((student) => student.id !== selectedStudent.id));
      toast({
        title: "Student deleted",
        description: `${selectedStudent.name} has been removed.`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      closeDelete();
    } catch (error) {
      toast({
        title: "Delete failed",
        description: error instanceof Error ? error.message : "Unexpected error",
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Layout title="All Students | Student Management">
      <VStack align="stretch" spacing={6} className="dashboard-reveal">
        <Box>
          <Heading size="lg" color="gray.800">Student Dashboard</Heading>
          <Text mt={1} color="gray.600">
            Track records, filter quickly, and manage each student profile.
          </Text>
        </Box>

        <Grid templateColumns={{ base: "1fr", md: "repeat(3, minmax(0, 1fr))" }} gap={4}>
          <DashboardStat label="Total Students" value={String(visibleStudents.length)} />
          <DashboardStat label="Average GPA" value={gpaAverage.toFixed(2)} />
          <DashboardStat
            label="Top Performer"
            value={topPerformer ? topPerformer.name : "-"}
            subtitle={topPerformer ? `GPA ${topPerformer.gpa.toFixed(2)}` : "No students"}
          />
        </Grid>

        <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="xl" p={{ base: 4, md: 5 }} boxShadow="sm">
          <VStack align="stretch" spacing={3}>
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onClear={() => setSearchQuery("")}
              isLoading={isSearching}
            />

            <HStack align="stretch" spacing={3} flexWrap="wrap">
              <Select value={majorFilter} onChange={(event) => setMajorFilter(event.target.value)} maxW={{ base: "full", md: "260px" }} bg="white">
                <option value="">All majors</option>
                {MAJORS.map((major) => (
                  <option key={major} value={major}>
                    {major}
                  </option>
                ))}
              </Select>

              <Select value={gpaFilter} onChange={(event) => setGpaFilter(event.target.value as GpaFilter)} maxW={{ base: "full", md: "180px" }} bg="white">
                {GPA_FILTERS.map((filter) => (
                  <option key={filter.value} value={filter.value}>
                    {filter.label}
                  </option>
                ))}
              </Select>

              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setMajorFilter("");
                  setGpaFilter("all");
                }}
                isDisabled={!hasFilters}
              >
                Clear filters
              </Button>
            </HStack>
          </VStack>
        </Box>

        <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="xl" boxShadow="sm" overflowX="auto">
          {isSearching ? (
            <StudentTableSkeleton />
          ) : visibleStudents.length === 0 ? (
            <EmptyState isFiltered={hasFilters} />
          ) : (
            <Table variant="simple">
              <Thead bg="gray.50">
                <Tr>
                  <Th>Name</Th>
                  <Th>Registration</Th>
                  <Th>Major</Th>
                  <Th isNumeric>GPA</Th>
                  <Th textAlign="right">Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {visibleStudents.map((student) => (
                  <Tr key={student.id}>
                    <Td fontWeight="semibold" color="gray.800">{student.name}</Td>
                    <Td fontFamily="mono" color="gray.600">{student.registrationNumber}</Td>
                    <Td color="gray.700">{student.major}</Td>
                    <Td isNumeric>
                      <Badge colorScheme={getGpaBadgeColor(student.gpa)} px={2.5} py={1} borderRadius="full">
                        {student.gpa.toFixed(2)}
                      </Badge>
                    </Td>
                    <Td>
                      <HStack justify="flex-end" spacing={2}>
                        <Tooltip label="View" hasArrow>
                          <IconButton
                            as={NextLink}
                            href={`/students/${student.id}`}
                            aria-label={`View ${student.name}`}
                            icon={<ViewIcon boxSize={5} />}
                            size="md"
                            variant="ghost"
                          />
                        </Tooltip>
                        <Tooltip label="Edit" hasArrow>
                          <IconButton
                            as={NextLink}
                            href={`/students/${student.id}/edit`}
                            aria-label={`Edit ${student.name}`}
                            icon={<EditIcon boxSize={5} />}
                            size="md"
                            variant="ghost"
                          />
                        </Tooltip>
                        <Tooltip label="Delete" hasArrow>
                          <IconButton
                            aria-label={`Delete ${student.name}`}
                            icon={<DeleteIcon boxSize={5} />}
                            size="md"
                            variant="ghost"
                            colorScheme="red"
                            onClick={() => openDelete(student)}
                          />
                        </Tooltip>
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          )}
        </Box>
      </VStack>

      <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={closeDelete}>
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader>Delete Student</AlertDialogHeader>
            <AlertDialogBody>
              {selectedStudent
                ? `Delete ${selectedStudent.name}? This action cannot be undone.`
                : "Delete this student?"}
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={closeDelete}>
                Cancel
              </Button>
              <Button colorScheme="red" onClick={handleDelete} ml={3} isLoading={isDeleting}>
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Layout>
  );
}

function DashboardStat({
  label,
  value,
  subtitle,
}: {
  label: string;
  value: string;
  subtitle?: string;
}) {
  return (
    <GridItem>
      <Stat bg="white" border="1px solid" borderColor="gray.200" borderRadius="xl" p={5} boxShadow="sm">
        <StatLabel color="gray.500" fontSize="xs" textTransform="uppercase" letterSpacing="0.06em">
          {label}
        </StatLabel>
        <StatNumber mt={2} fontSize="2xl" color="gray.800">
          {value}
        </StatNumber>
        {subtitle ? <Text color="gray.500" fontSize="sm">{subtitle}</Text> : null}
      </Stat>
    </GridItem>
  );
}

function StudentTableSkeleton() {
  return (
    <VStack align="stretch" spacing={5} py={6} px={6}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Box key={index}>
          <Skeleton height="12px" mb={2} borderRadius="md" />
          <SkeletonText noOfLines={1} skeletonHeight={3} width="60%" />
        </Box>
      ))}
    </VStack>
  );
}

function EmptyState({ isFiltered }: { isFiltered: boolean }) {
  return (
    <Box px={4} py={12} textAlign="center">
      <Heading size="md" mb={2} color="gray.800">
        {isFiltered ? "No matching students" : "No students yet"}
      </Heading>
      <Text color="gray.500">
        {isFiltered
          ? "Try adjusting search or filter values."
          : "Create your first student record to get started."}
      </Text>
    </Box>
  );
}

function getGpaBadgeColor(gpa: number): string {
  if (gpa >= 3.7) return "green";
  if (gpa >= 3.0) return "blue";
  if (gpa >= 2.0) return "yellow";
  return "red";
}
