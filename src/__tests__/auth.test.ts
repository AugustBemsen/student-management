import { validateCredentials, DEMO_USERS } from "@/lib/auth";

describe("Authentication", () => {
  describe("validateCredentials", () => {
    it("returns true for valid admin credentials", () => {
      expect(validateCredentials("admin", "admin123")).toBe(true);
    });

    it("returns true for valid teacher credentials", () => {
      expect(validateCredentials("teacher", "teacher123")).toBe(true);
    });

    it("returns false for invalid username", () => {
      expect(validateCredentials("unknown", "admin123")).toBe(false);
    });

    it("returns false for invalid password", () => {
      expect(validateCredentials("admin", "wrongpassword")).toBe(false);
    });

    it("returns false for empty credentials", () => {
      expect(validateCredentials("", "")).toBe(false);
    });

    it("is case-sensitive for username", () => {
      expect(validateCredentials("Admin", "admin123")).toBe(false);
    });

    it("is case-sensitive for password", () => {
      expect(validateCredentials("admin", "Admin123")).toBe(false);
    });
  });

  describe("DEMO_USERS", () => {
    it("contains at least 2 demo users", () => {
      expect(DEMO_USERS.length).toBeGreaterThanOrEqual(2);
    });

    it("each demo user has username and password", () => {
      for (const user of DEMO_USERS) {
        expect(user.username).toBeDefined();
        expect(user.username.length).toBeGreaterThan(0);
        expect(user.password).toBeDefined();
        expect(user.password.length).toBeGreaterThan(0);
      }
    });
  });
});
