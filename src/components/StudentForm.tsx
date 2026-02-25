import { useRouter } from "next/router";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Select,
  VStack,
  useToast,
  Text,
  SimpleGrid,
  HStack,
} from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { MAJORS } from "@/lib/majors";
import { studentFormSchema, type StudentFormInput } from "@/lib/validation";
import type { Student } from "@/types/student";

interface StudentFormProps {
  initialData?: Student;
  isEdit?: boolean;
}

type ApiErrorResponse = {
  error?: string;
  errors?: Record<string, string>;
};

const defaultValues = (initialData?: Student): StudentFormInput => ({
  name: initialData?.name ?? "",
  registrationNumber: initialData?.registrationNumber ?? "",
  major: initialData?.major ?? "",
  dob: initialData?.dob ?? "",
  gpa: initialData?.gpa?.toString() ?? "",
});

export default function StudentForm({ initialData, isEdit = false }: StudentFormProps) {
  const router = useRouter();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormInput>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: defaultValues(initialData),
    mode: "onBlur",
  });

  const onSubmit = handleSubmit(async (formData) => {
    try {
      const url = isEdit ? `/api/students/${initialData?.id}` : "/api/students";
      const method = isEdit ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = (await response.json()) as ApiErrorResponse;

        if (data.errors) {
          Object.entries(data.errors).forEach(([field, message]) => {
            if (field in formData) {
              setError(field as keyof StudentFormInput, { message });
            }
          });
          return;
        }

        throw new Error(data.error ?? "Something went wrong");
      }

      toast({
        title: isEdit ? "Student updated" : "Student added",
        description: isEdit
          ? "The student profile has been updated successfully."
          : "A new student has been created successfully.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      await router.push("/students");
    } catch (error) {
      toast({
        title: "Request failed",
        description: error instanceof Error ? error.message : "Unexpected error.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  });

  return (
    <Box
      as="form"
      onSubmit={onSubmit}
      bg="white"
      p={{ base: 5, md: 8 }}
      borderRadius="xl"
      border="1px solid"
      borderColor="gray.200"
      boxShadow="sm"
    >
      <VStack spacing={6} align="stretch">
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
          <FormControl isInvalid={Boolean(errors.name)} isRequired>
            <FormLabel>Full Name</FormLabel>
            <Input placeholder="e.g. John Doe" {...register("name")} />
            <FormErrorMessage>{errors.name?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={Boolean(errors.registrationNumber)} isRequired>
            <FormLabel>Registration Number</FormLabel>
            <Input placeholder="e.g. 202401234" {...register("registrationNumber")} />
            <FormErrorMessage>{errors.registrationNumber?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={Boolean(errors.major)} isRequired>
            <FormLabel>Major</FormLabel>
            <Select placeholder="Select a major" {...register("major")}>
              <option value="">Select a major</option>
              {MAJORS.map((major) => (
                <option key={major} value={major}>
                  {major}
                </option>
              ))}
            </Select>
            <FormErrorMessage>{errors.major?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={Boolean(errors.gpa)} isRequired>
            <FormLabel>GPA (0.0 - 4.0)</FormLabel>
            <Input type="number" step="0.01" min={0} max={4} placeholder="e.g. 3.80" {...register("gpa")} />
            <FormErrorMessage>{errors.gpa?.message}</FormErrorMessage>
          </FormControl>
        </SimpleGrid>

        <FormControl isInvalid={Boolean(errors.dob)} isRequired>
          <FormLabel>Date of Birth</FormLabel>
          <Input type="date" {...register("dob")} />
          <FormErrorMessage>{errors.dob?.message}</FormErrorMessage>
        </FormControl>

        <HStack justify="space-between" flexWrap="wrap" gap={3}>
          <Text color="gray.500" fontSize="sm">
            All fields are required and validated on both client and server.
          </Text>
          <Button type="submit" colorScheme="blue" size="lg" isLoading={isSubmitting} loadingText={isEdit ? "Updating..." : "Creating..."}>
            {isEdit ? "Update Student" : "Create Student"}
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
}
