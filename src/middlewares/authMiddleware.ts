import { NextFunction, Request, Response } from "express";
import type { AuthenticatedRequest } from "../types/auth.js";
import { verifyAuthToken } from "../utils/authTokens.js";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing auth token." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const payload = verifyAuthToken(token);
    (req as AuthenticatedRequest).authUser = payload;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid auth token." });
  }
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  const authReq = req as AuthenticatedRequest;
  if (authReq.authUser.role !== "SUPER_ADMIN") {
    return res.status(403).json({ message: "Super admin access required." });
  }
  return next();
}
