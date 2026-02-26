import { type ReactNode, useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  Link as ChakraLink,
  useDisclosure,
} from "@chakra-ui/react";
import { ArrowForwardIcon } from "@chakra-ui/icons";
import NextLink from "next/link";
import { useRouter } from "next/router";
import Head from "next/head";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export default function Layout({ children, title = "Student Management System" }: LayoutProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  const performLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      await router.replace("/");
      router.reload();
    } catch {
      window.location.href = "/";
    } finally {
      setIsLoggingOut(false);
      onClose();
    }
  };

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content="Student Information Management System" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <Box className="min-h-screen bg-[#f6f8fc]">
        <Box
          as="nav"
          className="sticky top-0 z-50 border-b border-gray-200 backdrop-blur-md"
          bg="rgba(246, 248, 252, 0.92)"
        >
          <Container maxW="7xl" py={3} px={{ base: 4, md: 6 }}>
            <Flex justify="space-between" align="center">
              <ChakraLink as={NextLink} href="/students" className="no-underline hover:no-underline">
                <HStack spacing={2}>
                  <Box className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-white font-bold text-xs tracking-wide">
                    SIS
                  </Box>
                  <Heading size="sm" className="text-gray-800" display={{ base: "none", sm: "block" }}>
                    Student Dashboard
                  </Heading>
                </HStack>
              </ChakraLink>

              {/* Desktop nav */}
              <HStack spacing={3} display={{ base: "none", md: "flex" }}>
                <Button as={NextLink} href="/students/new" colorScheme="blue" size="sm">
                  Add Student
                </Button>
                <Button
                  variant="outline"
                  onClick={onOpen}
                  isLoading={isLoggingOut}
                  loadingText="Signing out..."
                  size="sm"
                >
                  Sign Out
                </Button>
              </HStack>

              <Button
                variant="ghost"
                size="sm"
                leftIcon={<ArrowForwardIcon />}
                display={{ base: "inline-flex", md: "none" }}
                onClick={onOpen}
                isLoading={isLoggingOut}
                loadingText="Logging out..."
              >
                Logout
              </Button>
            </Flex>
          </Container>
        </Box>

        <Container maxW="7xl" className="py-4 md:py-8 px-4 md:px-6">
          {children}
        </Container>
      </Box>

      <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose} isCentered>
        <AlertDialogOverlay>
          <AlertDialogContent mx={4}>
            <AlertDialogHeader>Sign Out</AlertDialogHeader>
            <AlertDialogBody>
              Are you sure you want to sign out?
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onClose}>
                Cancel
              </Button>
              <Button colorScheme="red" ml={3} onClick={performLogout} isLoading={isLoggingOut}>
                Sign Out
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </>
  );
}
