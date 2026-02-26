/**
 * API route handler tests.
 * Tests the handler functions directly using mock req/res objects.
 */

import type { NextApiRequest, NextApiResponse } from "next";
import handler from "@/pages/api/students/index";
import studentByIdHandler from "@/pages/api/students/[id]";

function createMockReq(overrides: Partial<NextApiRequest> = {}): NextApiRequest {
  return {
    method: "GET",
    query: {},
    body: {},
    headers: {},
    ...overrides,
  } as NextApiRequest;
}

function createMockRes(): NextApiResponse & { _status: number; _json: unknown } {
  const res = {
    _status: 200,
    _json: null as unknown,
    status(code: number) {
      res._status = code;
      return res;
    },
    json(data: unknown) {
      res._json = data;
      return res;
    },
    setHeader() {
      return res;
    },
  } as unknown as NextApiResponse & { _status: number; _json: unknown };
  return res;
}

beforeEach(() => {
  (globalThis as { __TEST_SESSION_USER?: { username: string; isLoggedIn: boolean } }).__TEST_SESSION_USER = {
    username: "admin",
    isLoggedIn: true,
  };
});

afterEach(() => {
  delete (globalThis as { __TEST_SESSION_USER?: unknown }).__TEST_SESSION_USER;
});

describe("GET /api/students", () => {
  it("returns 200 with an array of students when authenticated", async () => {
    const req = createMockReq({ method: "GET" });
    const res = createMockRes();

    await handler(req, res);

    expect(res._status).toBe(200);
    expect(Array.isArray(res._json)).toBe(true);
    expect((res._json as unknown[]).length).toBeGreaterThanOrEqual(4);
  });

  it("returns 200 with filtered students when authenticated", async () => {
    const req = createMockReq({
      method: "GET",
      query: { q: "John" },
    });
    const res = createMockRes();

    await handler(req, res);

    expect(res._status).toBe(200);
    const students = res._json as Array<{ name: string }>;
    expect(students.some((s) => s.name.toLowerCase().includes("john"))).toBe(true);
  });

  it("returns 401 when unauthenticated", async () => {
    (globalThis as { __TEST_SESSION_USER?: undefined }).__TEST_SESSION_USER = undefined;

    const req = createMockReq({ method: "GET" });
    const res = createMockRes();

    await handler(req, res);

    expect(res._status).toBe(401);
    expect(res._json).toEqual({ error: "Unauthorized" });
  });
});

describe("POST /api/students", () => {
  it("returns 201 with created student on valid input when authenticated", async () => {
    const req = createMockReq({
      method: "POST",
      body: {
        name: "New Student",
        registrationNumber: "300000001",
        major: "Physics",
        dob: "2000-03-15",
        gpa: "3.50",
      },
    });
    const res = createMockRes();

    await handler(req, res);

    expect(res._status).toBe(201);
    const student = res._json as { id: string; name: string };
    expect(student.id).toBeDefined();
    expect(student.name).toBe("New Student");
  });

  it("returns 400 with errors on invalid input when authenticated", async () => {
    const req = createMockReq({
      method: "POST",
      body: {
        name: "",
        registrationNumber: "abc",
        major: "",
        dob: "",
        gpa: "",
      },
    });
    const res = createMockRes();

    await handler(req, res);

    expect(res._status).toBe(400);
    const data = res._json as { errors: Record<string, string> };
    expect(data.errors).toBeDefined();
    expect(typeof data.errors.name).toBe("string");
  });

  it("returns 401 when unauthenticated", async () => {
    (globalThis as { __TEST_SESSION_USER?: undefined }).__TEST_SESSION_USER = undefined;

    const req = createMockReq({
      method: "POST",
      body: {
        name: "Unauthed",
        registrationNumber: "300000002",
        major: "Physics",
        dob: "2000-01-01",
        gpa: "3.20",
      },
    });
    const res = createMockRes();

    await handler(req, res);

    expect(res._status).toBe(401);
    expect(res._json).toEqual({ error: "Unauthorized" });
  });
});

describe("Method not allowed", () => {
  it("returns 405 for unsupported methods on /api/students when authenticated", async () => {
    const req = createMockReq({ method: "DELETE" });
    const res = createMockRes();

    await handler(req, res);

    expect(res._status).toBe(405);
  });
});

describe("GET /api/students/[id]", () => {
  it("returns 200 with student data for a valid ID when authenticated", async () => {
    const req = createMockReq({ method: "GET", query: { id: "1" } });
    const res = createMockRes();

    await studentByIdHandler(req, res);

    expect(res._status).toBe(200);
    const student = res._json as { id: string; name: string };
    expect(student.id).toBe("1");
  });

  it("returns 404 for a non-existent ID when authenticated", async () => {
    const req = createMockReq({ method: "GET", query: { id: "nonexistent" } });
    const res = createMockRes();

    await studentByIdHandler(req, res);

    expect(res._status).toBe(404);
  });

  it("returns 401 when unauthenticated", async () => {
    (globalThis as { __TEST_SESSION_USER?: undefined }).__TEST_SESSION_USER = undefined;

    const req = createMockReq({ method: "GET", query: { id: "1" } });
    const res = createMockRes();

    await studentByIdHandler(req, res);

    expect(res._status).toBe(401);
    expect(res._json).toEqual({ error: "Unauthorized" });
  });
});

describe("PUT /api/students/[id]", () => {
  it("returns 200 with updated student on valid input when authenticated", async () => {
    const req = createMockReq({
      method: "PUT",
      query: { id: "2" },
      body: {
        name: "Jane Updated",
        registrationNumber: "202401245",
        major: "Mechanical Engineering",
        dob: "2002-05-21",
        gpa: "3.90",
      },
    });
    const res = createMockRes();

    await studentByIdHandler(req, res);

    expect(res._status).toBe(200);
    const student = res._json as { name: string; gpa: number };
    expect(student.name).toBe("Jane Updated");
  });

  it("returns 400 with errors on invalid input when authenticated", async () => {
    const req = createMockReq({
      method: "PUT",
      query: { id: "2" },
      body: { name: "", registrationNumber: "", major: "", dob: "", gpa: "" },
    });
    const res = createMockRes();

    await studentByIdHandler(req, res);

    expect(res._status).toBe(400);
  });

  it("returns 404 for non-existent student when authenticated", async () => {
    const req = createMockReq({
      method: "PUT",
      query: { id: "nonexistent" },
      body: {
        name: "Nobody",
        registrationNumber: "99999",
        major: "Computer Science",
        dob: "2000-01-01",
        gpa: "3.0",
      },
    });
    const res = createMockRes();

    await studentByIdHandler(req, res);

    expect(res._status).toBe(404);
  });
});

describe("DELETE /api/students/[id]", () => {
  it("returns 200 for an existing student when authenticated", async () => {
    const req = createMockReq({
      method: "DELETE",
      query: { id: "5" },
    });
    const res = createMockRes();

    await studentByIdHandler(req, res);

    expect(res._status).toBe(200);
  });

  it("returns 404 for a non-existent student when authenticated", async () => {
    const req = createMockReq({
      method: "DELETE",
      query: { id: "nonexistent-delete-test" },
    });
    const res = createMockRes();

    await studentByIdHandler(req, res);

    expect(res._status).toBe(404);
  });
});
