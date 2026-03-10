import { Response } from "express";
import { ApiSuccess, ApiError } from "../types";

export function ok<T>(res: Response, data: T, status = 200): void {
  const body: ApiSuccess<T> = { success: true, data };
  res.status(status).json(body);
}

export function fail(res: Response, error: string, status = 400): void {
  const body: ApiError = { success: false, error };
  res.status(status).json(body);
}