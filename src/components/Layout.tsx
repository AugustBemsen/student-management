import { type ReactNode, useEffect, useState } from "react";
import {
  Box,
  Container,
  Flex,
  Heading,
  Link as ChakraLink,
  HStack,
  Button,
  IconButton,
  VStack,
  Collapse,
  useDisclosure,
} from "@chakra-ui/react";
import { HamburgerIcon, CloseIcon } from "@chakra-ui/icons";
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
  const { isOpen, onToggle, onClose } = useDisclosure();

  useEffect(() => {
    onClose();
  }, [onClose, router.asPath]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      await router.replace("/");
      router.reload();
    } catch {
      window.location.href = "/";
    } finally {
      setIsLoggingOut(false);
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
                  onClick={handleLogout}
                  isLoading={isLoggingOut}
                  loadingText="Signing out..."
                  size="sm"
                >
                  Sign Out
                </Button>
              </HStack>

              {/* Mobile hamburger */}
              <IconButton
                aria-label="Toggle menu"
                icon={isOpen ? <CloseIcon boxSize={3} /> : <HamburgerIcon boxSize={5} />}
                variant="ghost"
                display={{ base: "inline-flex", md: "none" }}
                aria-expanded={isOpen}
                onClick={onToggle}
                size="sm"
              />
            </Flex>

            {/* Mobile dropdown menu */}
            <Collapse in={isOpen} animateOpacity>
              <VStack align="stretch" spacing={2} pt={3} pb={1} display={{ base: "flex", md: "none" }}>
                <Button as={NextLink} href="/students/new" colorScheme="blue" size="sm" w="full" onClick={onClose}>
                  Add Student
                </Button>
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  isLoading={isLoggingOut}
                  loadingText="Signing out..."
                  size="sm"
                  w="full"
                >
                  Sign Out
                </Button>
              </VStack>
            </Collapse>
          </Container>
        </Box>

        <Container maxW="7xl" className="py-4 md:py-8 px-4 md:px-6">
          {children}
        </Container>
      </Box>
    </>
  );
}
