import "iron-session";

declare module "iron-session" {
  interface IronSessionData {
    user?: {
      username: string;
      isLoggedIn: boolean;
    };
  }
}
