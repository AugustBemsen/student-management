import type { NextApiRequest, NextApiResponse } from "next";
import { getSession, validateCredentials } from "@/lib/auth";

type LoginResponse =
  | { success: true; username: string }
  | { error: string };

export default async function loginHandler(
  req: NextApiRequest,
  res: NextApiResponse<LoginResponse>
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  }

  const { username, password } = req.body as { username?: string; password?: string };

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  if (!validateCredentials(username, password)) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  const session = await getSession(req, res);
  session.user = { username, isLoggedIn: true };
  await session.save();

  return res.status(200).json({ success: true, username });
}
