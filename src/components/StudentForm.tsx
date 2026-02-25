import { useState } from "react";
import { useRouter } from "next/router";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  NumberInput,
  NumberInputField,
  VStack,
  useToast,
} from "@chakra-ui/react";
import { validateStudentForm, hasErrors } from "@/lib/validation";
import type { StudentFormData, ValidationErrors, Student } from "@/types/student";

interface StudentFormProps {
  initialData?: Student;
  isEdit?: boolean;
}

export default function StudentForm({ initialData, isEdit = false }: StudentFormProps) {
  const router = useRouter();
  const toast = useToast();

  const [formData, setFormData] = useState<StudentFormData>({
    name: initialData?.name ?? "",
    registrationNumber: initialData?.registrationNumber ?? "",
    major: initialData?.major ?? "",
    dob: initialData?.dob ?? "",
    gpa: initialData?.gpa?.toString() ?? "",
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: keyof StudentFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear field error on change
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation
    const validationErrors = validateStudentForm(formData);
    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const url = isEdit
        ? `/api/students/${initialData!.id}`
        : "/api/students";

      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        if (data.errors) {
          setErrors(data.errors);
          return;
        }
        throw new Error(data.error || "Something went wrong");
      }

      toast({
        title: isEdit ? "Student updated" : "Student added",
        description: isEdit
          ? "The student record has been updated successfully."
          : "A new student has been added successfully.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      router.push("/students");
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "An unexpected error occurred.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box as="form" onSubmit={handleSubmit} bg="white" p={8} borderRadius="lg" shadow="sm">
      <VStack spacing={5} align="stretch">
        <FormControl isInvalid={!!errors.name} isRequired>
          <FormLabel>Full Name</FormLabel>
          <Input
            placeholder="e.g. John Doe"
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
          />
          <FormErrorMessage>{errors.name}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={!!errors.registrationNumber} isRequired>
          <FormLabel>Registration Number</FormLabel>
          <Input
            placeholder="e.g. 202401234"
            value={formData.registrationNumber}
            onChange={(e) => handleChange("registrationNumber", e.target.value)}
          />
          <FormErrorMessage>{errors.registrationNumber}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={!!errors.major} isRequired>
          <FormLabel>Major</FormLabel>
          <Input
            placeholder="e.g. Computer Science"
            value={formData.major}
            onChange={(e) => handleChange("major", e.target.value)}
          />
          <FormErrorMessage>{errors.major}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={!!errors.dob} isRequired>
          <FormLabel>Date of Birth</FormLabel>
          <Input
            type="date"
            value={formData.dob}
            onChange={(e) => handleChange("dob", e.target.value)}
          />
          <FormErrorMessage>{errors.dob}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={!!errors.gpa} isRequired>
          <FormLabel>GPA (0.0 - 4.0)</FormLabel>
          <NumberInput
            min={0}
            max={4}
            step={0.1}
            precision={2}
            value={formData.gpa}
            onChange={(value) => handleChange("gpa", value)}
          >
            <NumberInputField placeholder="e.g. 3.80" />
          </NumberInput>
          <FormErrorMessage>{errors.gpa}</FormErrorMessage>
        </FormControl>

        <Button
          type="submit"
          colorScheme="blue"
          size="lg"
          isLoading={isSubmitting}
          loadingText={isEdit ? "Updating..." : "Adding..."}
        >
          {isEdit ? "Update Student" : "Add Student"}
        </Button>
      </VStack>
    </Box>
  );
}
