import { NextFunction, Request, Response } from "express";

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  // Keep error response standardized for clients.
  return res.status(500).json({ message: err.message || "Unexpected server error." });
}
