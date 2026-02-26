import type { NextApiHandler } from "next";
import type { GetServerSidePropsContext, GetServerSidePropsResult } from "next";

export function withIronSessionApiRoute(handler: NextApiHandler) {
  return handler;
}

export function withIronSessionSsr<P extends Record<string, unknown>>(
  handler: (context: GetServerSidePropsContext) => GetServerSidePropsResult<P> | Promise<GetServerSidePropsResult<P>>
) {
  return handler;
}
