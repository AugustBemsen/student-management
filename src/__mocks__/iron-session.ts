export interface SessionOptions {
  password: string;
  cookieName: string;
  cookieOptions?: {
    secure?: boolean;
  };
}

export async function getIronSession() {
  const mockSessionUser = (globalThis as { __TEST_SESSION_USER?: unknown }).__TEST_SESSION_USER;

  return {
    user: mockSessionUser,
    save: async () => {},
    destroy: () => {},
  };
}
