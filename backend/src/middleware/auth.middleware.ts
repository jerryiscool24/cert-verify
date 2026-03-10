import { Request, Response, NextFunction } from "express";
import { fail } from "../utils/response";

/**
 * Protects issuer-only routes (register, revoke).
 * Pass the key as: Authorization: Bearer <API_KEY>
 */
export function requireApiKey(req: Request, res: Response, next: NextFunction): void {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    fail(res, "Server misconfiguration: API_KEY not set", 500);
    return;
  }

  const authHeader = req.headers.authorization ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token || token !== apiKey) {
    fail(res, "Unauthorized — invalid or missing API key", 401);
    return;
  }

  next();
}