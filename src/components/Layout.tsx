import { ReactNode } from "react";
import { Box, Container, Flex, Heading, Link as ChakraLink } from "@chakra-ui/react";
import NextLink from "next/link";
import Head from "next/head";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export default function Layout({ children, title = "Student Management System" }: LayoutProps) {
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content="Student Information Management System" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <Box minH="100vh">
        {/* Navigation */}
        <Box as="nav" bg="blue.600" color="white" py={4} shadow="md">
          <Container maxW="container.xl">
            <Flex justify="space-between" align="center">
              <ChakraLink as={NextLink} href="/students" _hover={{ textDecoration: "none" }}>
                <Heading size="md">Student Management</Heading>
              </ChakraLink>
              <ChakraLink
                as={NextLink}
                href="/students/new"
                bg="white"
                color="blue.600"
                px={4}
                py={2}
                borderRadius="md"
                fontWeight="semibold"
                _hover={{ bg: "blue.50" }}
              >
                + Add Student
              </ChakraLink>
            </Flex>
          </Container>
        </Box>

        {/* Main Content */}
        <Container maxW="container.xl" py={8}>
          {children}
        </Container>
      </Box>
    </>
  );
}
