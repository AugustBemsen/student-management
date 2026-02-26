import { localDb as db } from "@/lib/localDb";

describe("localStorage database", () => {
  describe("getAll", () => {
    it("returns seeded students", () => {
      const students = db.getAll();
      expect(students.length).toBeGreaterThanOrEqual(5);
    });

    it("returns an array of student objects with expected shape", () => {
      const students = db.getAll();
      const first = students[0];
      expect(first).toBeDefined();
      expect(first).toHaveProperty("id");
      expect(first).toHaveProperty("name");
      expect(first).toHaveProperty("registrationNumber");
      expect(first).toHaveProperty("major");
      expect(first).toHaveProperty("dob");
      expect(first).toHaveProperty("gpa");
    });
  });

  describe("getById", () => {
    it("returns a student when given a valid ID", () => {
      const student = db.getById("1");
      expect(student).toBeDefined();
      expect(student?.name).toBe("John Doe");
    });

    it("returns undefined for a non-existent ID", () => {
      const student = db.getById("nonexistent-id-999");
      expect(student).toBeUndefined();
    });
  });

  describe("create", () => {
    it("creates a new student and returns it with an ID", () => {
      const input = {
        name: "Test Student",
        registrationNumber: "999999999",
        major: "Computer Science",
        dob: "2000-06-15",
        gpa: 3.5,
      };

      const created = db.create(input);

      expect(created.id).toBeDefined();
      expect(created.name).toBe("Test Student");
      expect(created.gpa).toBe(3.5);

      // Verify it's retrievable
      const fetched = db.getById(created.id);
      expect(fetched).toEqual(created);
    });
  });

  describe("update", () => {
    it("updates an existing student and returns the updated record", () => {
      const updated = db.update("1", { name: "John Updated" });
      expect(updated).not.toBeNull();
      expect(updated?.name).toBe("John Updated");

      // Verify persistence
      const fetched = db.getById("1");
      expect(fetched?.name).toBe("John Updated");

      // Restore original
      db.update("1", { name: "John Doe" });
    });

    it("returns null for a non-existent ID", () => {
      const result = db.update("nonexistent-id-999", { name: "Nobody" });
      expect(result).toBeNull();
    });
  });

  describe("delete", () => {
    it("deletes an existing student and returns true", () => {
      const created = db.create({
        name: "Delete Me",
        registrationNumber: "888888888",
        major: "Mathematics",
        dob: "2001-01-01",
        gpa: 2.5,
      });

      const deleted = db.delete(created.id);
      expect(deleted).toBe(true);

      const fetched = db.getById(created.id);
      expect(fetched).toBeUndefined();
    });

    it("returns false for a non-existent ID", () => {
      const result = db.delete("nonexistent-id-999");
      expect(result).toBe(false);
    });
  });

  describe("search", () => {
    it("returns all students when no filters are provided", () => {
      const results = db.search({});
      expect(results.length).toBeGreaterThanOrEqual(4);
    });

    it("filters by name query", () => {
      const results = db.search({ query: "jane" });
      expect(results.length).toBeGreaterThanOrEqual(1);
      expect(results.some((s) => s.name.toLowerCase().includes("jane"))).toBe(true);
    });

    it("filters by major", () => {
      const results = db.search({ major: "Computer Science" });
      expect(results.every((s) => s.major === "Computer Science")).toBe(true);
    });

    it("filters by high GPA", () => {
      const results = db.search({ gpaFilter: "high" });
      expect(results.every((s) => s.gpa >= 3.7)).toBe(true);
    });

    it("filters by mid GPA", () => {
      const results = db.search({ gpaFilter: "mid" });
      expect(results.every((s) => s.gpa >= 3.0 && s.gpa < 3.7)).toBe(true);
    });

    it("returns empty array when no matches", () => {
      const results = db.search({ query: "zzzznonexistentzzzz" });
      expect(results).toEqual([]);
    });
  });
});
