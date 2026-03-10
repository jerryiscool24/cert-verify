import { Router, Request, Response, IRouter } from "express";
import { ok } from "../utils/response";

export const healthRoutes: IRouter = Router();

healthRoutes.get("/", (_req: Request, res: Response) => {
  ok(res, {
    status:    "ok",
    timestamp: new Date().toISOString(),
    uptime:    Math.floor(process.uptime()),
    env:       process.env.NODE_ENV ?? "development",
    contract:  process.env.CONTRACT_ADDRESS ?? "not set",
  });
});