import { type ReactNode } from "react";
import {
  Box,
  Container,
  Flex,
  Heading,
  Link as ChakraLink,
  HStack,
  Button,
} from "@chakra-ui/react";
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
        <Box
          as="nav"
          position="sticky"
          top={0}
          zIndex={50}
          bg="rgba(246, 248, 252, 0.92)"
          backdropFilter="blur(8px)"
          borderBottom="1px solid"
          borderColor="gray.200"
        >
          <Container maxW="7xl" py={4}>
            <Flex justify="space-between" align="center">
              <ChakraLink as={NextLink} href="/students" _hover={{ textDecoration: "none" }}>
                <HStack spacing={3}>
                  <Box
                    borderRadius="lg"
                    bg="blue.600"
                    px={3}
                    py={2}
                    color="white"
                    fontWeight="700"
                    fontSize="sm"
                    letterSpacing="0.5px"
                  >
                    SIS
                  </Box>
                  <Heading size="md" color="gray.800">
                    Student Dashboard
                  </Heading>
                </HStack>
              </ChakraLink>

              <Button as={NextLink} href="/students/new" colorScheme="blue">
                Add Student
              </Button>
            </Flex>
          </Container>
        </Box>

        <Container maxW="7xl" py={{ base: 6, md: 8 }}>
          {children}
        </Container>
      </Box>
    </>
  );
}
