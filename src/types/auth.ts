import type { Request } from "express";

export type UserRole = "SUPER_ADMIN" | "USER";

export type JwtPayload = {
  sub: string;
  email: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  role: UserRole;
};

export type AuthenticatedRequest = Request & {
  authUser: JwtPayload;
};
