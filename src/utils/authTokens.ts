import jwt from "jsonwebtoken";
import type { JwtPayload, UserRole } from "../types/auth.js";

const secret = process.env.JWT_SECRET ?? "dev-secret";

export function signAuthToken(input: {
  id: string;
  email: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  role: UserRole;
}) {
  const payload: JwtPayload = {
    sub: input.id,
    email: input.email,
    name: input.name,
    firstName: input.firstName ?? null,
    lastName: input.lastName ?? null,
    role: input.role,
  };

  return jwt.sign(payload, secret, { expiresIn: "7d" });
}

export function verifyAuthToken(token: string) {
  return jwt.verify(token, secret) as JwtPayload;
}
