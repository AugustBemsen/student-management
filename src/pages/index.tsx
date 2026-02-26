import { useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import {
  Box,
  Button,
  Container,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Heading,
  Input,
  Text,
  VStack,
  useToast,
  InputGroup,
  InputRightElement,
  IconButton,
  HStack,
} from "@chakra-ui/react";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { getSSRSession } from "@/lib/auth";
import type { GetServerSideProps } from "next";

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getSSRSession(context);

  if (session.user?.isLoggedIn) {
    return { redirect: { destination: "/students", permanent: false } };
  }

  return { props: {} };
};

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json() as { success?: boolean; error?: string };

      if (!res.ok) {
        setError(data.error ?? "Login failed. Please try again.");
        return;
      }

      toast({
        title: "Welcome back!",
        description: `Logged in as ${username}.`,
        status: "success",
        duration: 2000,
        isClosable: true,
      });

      await router.push("/students");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Sign In | Student Management System</title>
        <meta name="description" content="Sign in to manage student records" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <Box minH="100vh" bg="#f6f8fc" display="flex" alignItems="center" justifyContent="center">
        <Container maxW="md" px={{ base: 4, md: 8 }}>
          <VStack spacing={8} align="stretch">
            {/* Logo / Branding */}
            <VStack spacing={3} textAlign="center">
              <HStack spacing={3} justify="center">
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
                <Heading size="lg" color="gray.800">
                  Student Dashboard
                </Heading>
              </HStack>
              <Text color="gray.500" fontSize="sm">
                Sign in to access the Student Information System
              </Text>
            </VStack>

            {/* Login Card */}
            <Box
              as="form"
              onSubmit={handleSubmit}
              bg="white"
              p={{ base: 6, md: 8 }}
              borderRadius="xl"
              border="1px solid"
              borderColor="gray.200"
              boxShadow="sm"
            >
              <VStack spacing={5} align="stretch">
                <Heading size="md" color="gray.800">
                  Sign In
                </Heading>

                {error && (
                  <Box bg="red.50" border="1px solid" borderColor="red.200" borderRadius="lg" px={4} py={3}>
                    <Text color="red.600" fontSize="sm">{error}</Text>
                  </Box>
                )}

                <FormControl isRequired isInvalid={!!error && !username.trim()}>
                  <FormLabel fontSize="sm" fontWeight="medium">Username</FormLabel>
                  <Input
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); setError(""); }}
                    autoComplete="username"
                    autoFocus
                  />
                  <FormErrorMessage>Username is required.</FormErrorMessage>
                </FormControl>

                <FormControl isRequired isInvalid={!!error && !password.trim()}>
                  <FormLabel fontSize="sm" fontWeight="medium">Password</FormLabel>
                  <InputGroup>
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(""); }}
                      autoComplete="current-password"
                    />
                    <InputRightElement>
                      <IconButton
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        icon={showPassword ? <ViewOffIcon /> : <ViewIcon />}
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowPassword((prev) => !prev)}
                      />
                    </InputRightElement>
                  </InputGroup>
                  <FormErrorMessage>Password is required.</FormErrorMessage>
                </FormControl>

                <Button
                  type="submit"
                  colorScheme="blue"
                  size="lg"
                  w="full"
                  isLoading={isLoading}
                  loadingText="Signing in..."
                >
                  Sign In
                </Button>
              </VStack>
            </Box>

            {/* Demo credentials */}
            <Box
              bg="blue.50"
              border="1px solid"
              borderColor="blue.100"
              borderRadius="xl"
              px={5}
              py={4}
            >
              <Text fontWeight="semibold" fontSize="sm" color="blue.800" mb={2}>
                Demo Credentials
              </Text>
              <VStack align="start" spacing={1}>
                <Text fontSize="sm" color="blue.700">
                  Admin: <Text as="span" fontFamily="mono">admin</Text> / <Text as="span" fontFamily="mono">admin123</Text>
                </Text>
                <Text fontSize="sm" color="blue.700">
                  Teacher: <Text as="span" fontFamily="mono">teacher</Text> / <Text as="span" fontFamily="mono">teacher123</Text>
                </Text>
              </VStack>
            </Box>
          </VStack>
        </Container>
      </Box>
    </>
  );
}
