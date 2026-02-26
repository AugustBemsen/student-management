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
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Code,
} from "@chakra-ui/react";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { getSSRSession } from "@/lib/auth";
import type { GetServerSideProps } from "next";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required.").trim(),
  password: z.string().min(1, "Password is required."),
});

type LoginFormData = z.infer<typeof loginSchema>;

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

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json() as { success?: boolean; error?: string };

      if (!res.ok) {
        setServerError(result.error ?? "Login failed. Please try again.");
        return;
      }

      toast({
        title: "Welcome back!",
        description: `Logged in as ${data.username}.`,
        status: "success",
        duration: 2000,
        isClosable: true,
      });

      await router.push("/students");
    } catch {
      setServerError("Network error. Please try again.");
    }
  };

  return (
    <>
      <Head>
        <title>Sign In | Student Management System</title>
        <meta name="description" content="Sign in to manage student records" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <Box className="min-h-screen bg-[#f6f8fc] flex items-center justify-center">
        <Container maxW="md" className="px-4 md:px-8">
          <VStack spacing={8} align="stretch" className="animate-fadeIn">
            <VStack spacing={3} className="text-center">
              <HStack spacing={3} justify="center">
                <Box className="rounded-lg bg-blue-600 px-3 py-2 text-white font-bold text-sm tracking-wide">
                  SIS
                </Box>
                <Heading size="lg" className="text-gray-800">
                  Student Dashboard
                </Heading>
              </HStack>
              <Text className="text-gray-500 text-sm">
                Sign in to access the Student Information System
              </Text>
            </VStack>

            <Box
              as="form"
              onSubmit={handleSubmit(onSubmit)}
              className="rounded-xl border border-gray-200 bg-white shadow-sm"
              p={{ base: 6, md: 8 }}
            >
              <VStack spacing={5} align="stretch">
                <Heading size="md" className="text-gray-800">
                  Sign In
                </Heading>

                {serverError && (
                  <Box className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                    <Text className="text-red-600 text-sm">{serverError}</Text>
                  </Box>
                )}

                <FormControl isInvalid={!!errors.username}>
                  <FormLabel className="text-sm font-medium">Username</FormLabel>
                  <Input
                    placeholder="Enter your username"
                    {...register("username", { onChange: () => { setServerError(""); clearErrors("username"); } })}
                    autoComplete="username"
                    autoFocus
                  />
                  <FormErrorMessage>{errors.username?.message}</FormErrorMessage>
                </FormControl>

                <FormControl isInvalid={!!errors.password}>
                  <FormLabel className="text-sm font-medium">Password</FormLabel>
                  <InputGroup>
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      {...register("password", { onChange: () => { setServerError(""); clearErrors("password"); } })}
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
                  <FormErrorMessage>{errors.password?.message}</FormErrorMessage>
                </FormControl>

                <Button
                  type="submit"
                  colorScheme="blue"
                  size="lg"
                  className="w-full"
                  isLoading={isSubmitting}
                  loadingText="Signing in..."
                >
                  Sign In
                </Button>
              </VStack>
            </Box>

            <Box className="rounded-xl border border-blue-100 bg-blue-50 px-5 py-4">
              <Text className="font-semibold text-sm text-blue-800 mb-3">
                Demo Accounts — use these to sign in
              </Text>
              <Table size="sm" variant="unstyled">
                <Thead>
                  <Tr>
                    <Th px={0} className="text-blue-600 text-xs">Role</Th>
                    <Th px={2} className="text-blue-600 text-xs">Username</Th>
                    <Th px={0} className="text-blue-600 text-xs">Password</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  <Tr>
                    <Td px={0} py={1.5} className="text-blue-700 text-sm">Admin</Td>
                    <Td px={2} py={1.5}><Code colorScheme="blue" className="text-sm">admin</Code></Td>
                    <Td px={0} py={1.5}><Code colorScheme="blue" className="text-sm">admin123</Code></Td>
                  </Tr>
                  <Tr>
                    <Td px={0} py={1.5} className="text-blue-700 text-sm">Teacher</Td>
                    <Td px={2} py={1.5}><Code colorScheme="blue" className="text-sm">teacher</Code></Td>
                    <Td px={0} py={1.5}><Code colorScheme="blue" className="text-sm">teacher123</Code></Td>
                  </Tr>
                </Tbody>
              </Table>
            </Box>
          </VStack>
        </Container>
      </Box>
    </>
  );
}
