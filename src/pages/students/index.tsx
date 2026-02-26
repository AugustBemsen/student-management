import { useEffect, useMemo, useRef, useState } from "react";
import { type GetServerSideProps, type InferGetServerSidePropsType } from "next";
import NextLink from "next/link";
import { withAuth } from "@/lib/auth";
import { db } from "@/lib/db";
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
  useBreakpointValue,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { DeleteIcon, EditIcon, ViewIcon } from "@chakra-ui/icons";
import Layout from "@/components/Layout";
import SearchBar from "@/components/SearchBar";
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
  students: initialStudents,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const toast = useToast();
  const isMobile = useBreakpointValue({ base: true, md: false });
  const [searchQuery, setSearchQuery] = useState("");
  const [majorFilter, setMajorFilter] = useState("");
  const [gpaFilter, setGpaFilter] = useState<GpaFilter>("all");
  const [visibleStudents, setVisibleStudents] = useState<Student[]>(initialStudents);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  const debouncedQuery = useDebouncedValue(searchQuery, 350);
  const hasFilters = Boolean(searchQuery || majorFilter || gpaFilter !== "all");

  // Fetch students from API when filters change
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

        if (!response.ok) throw new Error("Failed to fetch students.");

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

      if (!response.ok) throw new Error("Failed to delete student");

      setVisibleStudents((prev) => prev.filter((s) => s.id !== selectedStudent.id));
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
      <VStack align="stretch" spacing={6} className="space-y-6">
        <Box>
          <Heading size="lg" className="text-gray-800">Student Dashboard</Heading>
          <Text mt={1} className="text-gray-500">
            Track records, filter quickly, and manage each student profile.
          </Text>
          <Button
            as={NextLink}
            href="/students/new"
            colorScheme="blue"
            size="sm"
            mt={4}
            display={{ base: "inline-flex", md: "none" }}
          >
            Add Student
          </Button>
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

        <Box className="rounded-xl border border-gray-200 bg-white shadow-sm" p={{ base: 4, md: 5 }}>
          <VStack align="stretch" spacing={3}>
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onClear={() => setSearchQuery("")}
              isLoading={isSearching}
            />

            <HStack align="stretch" spacing={3} className="flex-wrap">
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

        <Box className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-x-auto">
          {isSearching ? (
            <StudentTableSkeleton />
          ) : visibleStudents.length === 0 ? (
            <EmptyState isFiltered={hasFilters} />
          ) : isMobile ? (
            <VStack align="stretch" spacing={0} divider={<Box borderBottom="1px solid" borderColor="gray.100" />}>
              {visibleStudents.map((student) => (
                <StudentCard key={student.id} student={student} onDelete={openDelete} />
              ))}
            </VStack>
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
                  <Tr key={student.id} className="transition-colors hover:bg-gray-50">
                    <Td className="font-semibold text-gray-800">{student.name}</Td>
                    <Td className="font-mono text-gray-500">{student.registrationNumber}</Td>
                    <Td className="text-gray-700">{student.major}</Td>
                    <Td isNumeric>
                      <Badge colorScheme={getGpaBadgeColor(student.gpa)} className="rounded-full px-2.5 py-1">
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

      <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={closeDelete} isCentered>
        <AlertDialogOverlay>
          <AlertDialogContent mx={4}>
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

function StudentCard({ student, onDelete }: { student: Student; onDelete: (s: Student) => void }) {
  return (
    <Box className="p-4">
      <HStack justify="space-between" align="start" mb={2}>
        <Box flex={1} minW={0}>
          <Text className="font-semibold text-sm text-gray-800 truncate">
            {student.name}
          </Text>
          <Text className="font-mono text-xs text-gray-500">
            {student.registrationNumber}
          </Text>
        </Box>
        <Badge colorScheme={getGpaBadgeColor(student.gpa)} className="rounded-full px-2 py-0.5 text-xs shrink-0">
          {student.gpa.toFixed(2)}
        </Badge>
      </HStack>
      <Text className="text-xs text-gray-600 mb-3">{student.major}</Text>
      <HStack spacing={2}>
        <Button as={NextLink} href={`/students/${student.id}`} size="xs" variant="outline" leftIcon={<ViewIcon />}>
          View
        </Button>
        <Button as={NextLink} href={`/students/${student.id}/edit`} size="xs" variant="outline" leftIcon={<EditIcon />}>
          Edit
        </Button>
        <Button size="xs" variant="outline" colorScheme="red" leftIcon={<DeleteIcon />} onClick={() => onDelete(student)}>
          Delete
        </Button>
      </HStack>
    </Box>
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
      <Stat className="rounded-xl border border-gray-200 bg-white shadow-sm p-5">
        <StatLabel className="text-gray-500 text-xs uppercase tracking-wide">
          {label}
        </StatLabel>
        <StatNumber mt={2} className="text-2xl text-gray-800">
          {value}
        </StatNumber>
        {subtitle ? <Text className="text-sm text-gray-500">{subtitle}</Text> : null}
      </Stat>
    </GridItem>
  );
}

function StudentTableSkeleton() {
  return (
    <VStack align="stretch" spacing={5} className="py-6 px-6">
      {Array.from({ length: 5 }).map((_, index) => (
        <Box key={index}>
          <Box className="h-3 mb-2 rounded bg-gray-200 animate-pulse" />
          <Box className="h-2 rounded bg-gray-100 animate-pulse w-3/5" />
        </Box>
      ))}
    </VStack>
  );
}

function EmptyState({ isFiltered }: { isFiltered: boolean }) {
  return (
    <Box className="px-4 py-12 text-center">
      <Heading size="md" className="mb-2 text-gray-800">
        {isFiltered ? "No matching students" : "No students yet"}
      </Heading>
      <Text className="text-gray-500">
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
