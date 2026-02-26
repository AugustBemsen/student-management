import type { NextApiRequest, NextApiResponse } from "next";
import { getSession } from "@/lib/auth";

export default async function logoutHandler(
  req: NextApiRequest,
  res: NextApiResponse<{ success: boolean }>
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false });
  }

  const session = await getSession(req, res);
  await session.destroy();
  return res.status(200).json({ success: true });
}
