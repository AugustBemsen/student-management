import { useState } from "react";
import { GetServerSideProps, InferGetServerSidePropsType } from "next";
import NextLink from "next/link";
import {
  Box,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Text,
  Link as ChakraLink,
} from "@chakra-ui/react";
import Layout from "@/components/Layout";
import SearchBar from "@/components/SearchBar";
import { db } from "@/lib/db";
import type { Student } from "@/types/student";

interface StudentListProps {
  students: Student[];
}

export const getServerSideProps: GetServerSideProps<StudentListProps> = async () => {
  const students = db.getAll();
  return { props: { students } };
};

export default function StudentListPage({
  students,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredStudents = students.filter((student) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      student.name.toLowerCase().includes(query) ||
      student.major.toLowerCase().includes(query) ||
      student.gpa.toString().includes(query)
    );
  });

  const getGpaBadgeColor = (gpa: number): string => {
    if (gpa >= 3.7) return "green";
    if (gpa >= 3.0) return "blue";
    if (gpa >= 2.0) return "yellow";
    return "red";
  };

  return (
    <Layout title="All Students | Student Management">
      <Box mb={6}>
        <Heading size="lg" mb={4}>
          Students
        </Heading>
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
      </Box>

      {filteredStudents.length === 0 ? (
        <Box bg="white" p={8} borderRadius="lg" shadow="sm" textAlign="center">
          <Text color="gray.500" fontSize="lg">
            {searchQuery
              ? "No students match your search."
              : "No students found. Add one to get started."}
          </Text>
        </Box>
      ) : (
        <Box bg="white" borderRadius="lg" shadow="sm" overflowX="auto">
          <Table variant="simple">
            <Thead bg="gray.50">
              <Tr>
                <Th>Name</Th>
                <Th>Registration No.</Th>
                <Th>Major</Th>
                <Th isNumeric>GPA</Th>
              </Tr>
            </Thead>
            <Tbody>
              {filteredStudents.map((student) => (
                <Tr
                  key={student.id}
                  _hover={{ bg: "gray.50" }}
                  cursor="pointer"
                  transition="background 0.15s"
                >
                  <Td>
                    <ChakraLink
                      as={NextLink}
                      href={`/students/${student.id}`}
                      color="blue.600"
                      fontWeight="medium"
                      _hover={{ textDecoration: "underline" }}
                    >
                      {student.name}
                    </ChakraLink>
                  </Td>
                  <Td>
                    <Text fontFamily="mono" fontSize="sm">
                      {student.registrationNumber}
                    </Text>
                  </Td>
                  <Td>{student.major}</Td>
                  <Td isNumeric>
                    <Badge colorScheme={getGpaBadgeColor(student.gpa)} fontSize="sm">
                      {student.gpa.toFixed(2)}
                    </Badge>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      )}

      <Text mt={4} color="gray.500" fontSize="sm">
        Showing {filteredStudents.length} of {students.length} students
      </Text>
    </Layout>
  );
}
