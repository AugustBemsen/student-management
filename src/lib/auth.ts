import type { SessionOptions, IronSession } from "iron-session";
import { getIronSession } from "iron-session";
import type {
  GetServerSidePropsContext,
  GetServerSidePropsResult,
  NextApiRequest,
  NextApiResponse,
} from "next";

export interface SessionData {
  user?: {
    username: string;
    isLoggedIn: boolean;
  };
}

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET ?? "complex_password_at_least_32_characters_long_1234",
  cookieName: "sis_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
  },
};

/** Hardcoded demo credentials */
export const DEMO_USERS = [
  { username: "admin", password: "admin123" },
  { username: "teacher", password: "teacher123" },
] as const;

export function validateCredentials(username: string, password: string): boolean {
  return DEMO_USERS.some(
    (user) => user.username === username && user.password === password
  );
}

/** Get the iron-session from a Next.js API request */
export async function getSession(req: NextApiRequest, res: NextApiResponse): Promise<IronSession<SessionData>> {
  return getIronSession<SessionData>(req, res, sessionOptions);
}

/** Enforce authentication for API routes */
export async function requireApiAuth(
  req: NextApiRequest,
  res: NextApiResponse
): Promise<boolean> {
  const session = await getSession(req, res);

  if (!session.user?.isLoggedIn) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }

  return true;
}

/** Get the iron-session from a getServerSideProps context */
export async function getSSRSession(context: GetServerSidePropsContext): Promise<IronSession<SessionData>> {
  return getIronSession<SessionData>(context.req, context.res, sessionOptions);
}

/** Wrap getServerSideProps with auth check — redirects to login if not authenticated */
export function withAuth<P extends Record<string, unknown>>(
  handler: (context: GetServerSidePropsContext) => GetServerSidePropsResult<P> | Promise<GetServerSidePropsResult<P>>
) {
  return async (context: GetServerSidePropsContext): Promise<GetServerSidePropsResult<P>> => {
    const session = await getSSRSession(context);

    if (!session.user?.isLoggedIn) {
      return {
        redirect: {
          destination: "/",
          permanent: false,
        },
      };
    }

    return handler(context);
  };
}
