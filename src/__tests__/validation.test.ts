import {
  studentFormSchema,
  studentInputSchema,
  formToStudentInput,
  zodErrorsToFieldErrors,
} from "@/lib/validation";

describe("studentFormSchema", () => {
  const validData = {
    name: "John Doe",
    registrationNumber: "202401234",
    major: "Computer Science",
    dob: "2001-05-05",
    gpa: "3.80",
  };

  it("accepts valid student data", () => {
    const result = studentFormSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  describe("name validation", () => {
    it("rejects empty name", () => {
      const result = studentFormSchema.safeParse({ ...validData, name: "" });
      expect(result.success).toBe(false);
    });

    it("rejects name with fewer than 2 characters", () => {
      const result = studentFormSchema.safeParse({ ...validData, name: "A" });
      expect(result.success).toBe(false);
    });

    it("trims whitespace from name", () => {
      const result = studentFormSchema.safeParse({ ...validData, name: "  Jane Doe  " });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe("Jane Doe");
      }
    });
  });

  describe("registrationNumber validation", () => {
    it("rejects non-numeric registration numbers", () => {
      const result = studentFormSchema.safeParse({ ...validData, registrationNumber: "ABCDE" });
      expect(result.success).toBe(false);
    });

    it("rejects registration numbers shorter than 5 digits", () => {
      const result = studentFormSchema.safeParse({ ...validData, registrationNumber: "1234" });
      expect(result.success).toBe(false);
    });

    it("accepts registration numbers with 5+ digits", () => {
      const result = studentFormSchema.safeParse({ ...validData, registrationNumber: "12345" });
      expect(result.success).toBe(true);
    });
  });

  describe("major validation", () => {
    it("rejects empty major", () => {
      const result = studentFormSchema.safeParse({ ...validData, major: "" });
      expect(result.success).toBe(false);
    });

    it("rejects invalid major not in MAJORS list", () => {
      const result = studentFormSchema.safeParse({ ...validData, major: "Basket Weaving" });
      expect(result.success).toBe(false);
    });

    it("accepts valid major from MAJORS list", () => {
      const result = studentFormSchema.safeParse({ ...validData, major: "Mathematics" });
      expect(result.success).toBe(true);
    });
  });

  describe("dob validation", () => {
    it("rejects empty date of birth", () => {
      const result = studentFormSchema.safeParse({ ...validData, dob: "" });
      expect(result.success).toBe(false);
    });

    it("rejects invalid date strings", () => {
      const result = studentFormSchema.safeParse({ ...validData, dob: "not-a-date" });
      expect(result.success).toBe(false);
    });

    it("rejects future dates", () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const result = studentFormSchema.safeParse({
        ...validData,
        dob: futureDate.toISOString().split("T")[0],
      });
      expect(result.success).toBe(false);
    });

    it("accepts valid past date", () => {
      const result = studentFormSchema.safeParse({ ...validData, dob: "2000-01-15" });
      expect(result.success).toBe(true);
    });
  });

  describe("gpa validation", () => {
    it("rejects empty GPA", () => {
      const result = studentFormSchema.safeParse({ ...validData, gpa: "" });
      expect(result.success).toBe(false);
    });

    it("rejects non-numeric GPA", () => {
      const result = studentFormSchema.safeParse({ ...validData, gpa: "abc" });
      expect(result.success).toBe(false);
    });

    it("rejects GPA below 0", () => {
      const result = studentFormSchema.safeParse({ ...validData, gpa: "-1" });
      expect(result.success).toBe(false);
    });

    it("rejects GPA above 4.0", () => {
      const result = studentFormSchema.safeParse({ ...validData, gpa: "4.5" });
      expect(result.success).toBe(false);
    });

    it("accepts GPA of 0", () => {
      const result = studentFormSchema.safeParse({ ...validData, gpa: "0" });
      expect(result.success).toBe(true);
    });

    it("accepts GPA of 4.0", () => {
      const result = studentFormSchema.safeParse({ ...validData, gpa: "4.0" });
      expect(result.success).toBe(true);
    });
  });
});

describe("studentInputSchema", () => {
  it("accepts numeric GPA directly (server-side usage)", () => {
    const result = studentInputSchema.safeParse({
      name: "John Doe",
      registrationNumber: "202401234",
      major: "Computer Science",
      dob: "2001-05-05",
      gpa: 3.8,
    });
    expect(result.success).toBe(true);
  });
});

describe("formToStudentInput", () => {
  it("converts form data with string GPA to numeric GPA", () => {
    const input = formToStudentInput({
      name: "  John Doe  ",
      registrationNumber: "  202401234  ",
      major: "  Computer Science  ",
      dob: "2001-05-05",
      gpa: "3.80",
    });

    expect(input).toEqual({
      name: "John Doe",
      registrationNumber: "202401234",
      major: "Computer Science",
      dob: "2001-05-05",
      gpa: 3.8,
    });
  });
});

describe("zodErrorsToFieldErrors", () => {
  it("converts ZodError issues to flat field error map", () => {
    const result = studentFormSchema.safeParse({
      name: "",
      registrationNumber: "abc",
      major: "",
      dob: "",
      gpa: "",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fieldErrors = zodErrorsToFieldErrors(result.error);
      expect(typeof fieldErrors.name).toBe("string");
      expect(typeof fieldErrors.registrationNumber).toBe("string");
      expect(typeof fieldErrors.major).toBe("string");
      expect(typeof fieldErrors.dob).toBe("string");
      expect(typeof fieldErrors.gpa).toBe("string");
    }
  });
});
