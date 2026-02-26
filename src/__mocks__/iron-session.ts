export interface SessionOptions {
  password: string;
  cookieName: string;
  cookieOptions?: {
    secure?: boolean;
  };
}

export async function getIronSession() {
  return {
    user: undefined,
    save: async () => {},
    destroy: () => {},
  };
}
