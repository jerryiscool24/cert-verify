import { Router, Request, Response, IRouter } from "express";
import { queryAuditByHash, queryAllAudit } from "../db/database";
import { requireApiKey } from "../middleware/auth.middleware";
import { ok, fail }      from "../utils/response";
import { isValidHash }   from "../services/hash.service";

export const auditRoutes: IRouter = Router();

// ── GET /api/audit/:hash ──────────────────────────────────────────
// Get full history of a specific document hash
auditRoutes.get("/:hash", async (req: Request, res: Response) => {
  try {
    const hash = req.params.hash as string;

    if (!isValidHash(hash)) {
      fail(res, "Invalid hash format");
      return;
    }

    const entries = await queryAuditByHash(hash);
    ok(res, { hash, entries, total: entries.length });
  } catch (err) {
    fail(res, (err as Error).message, 500);
  }
});

// ── GET /api/audit ────────────────────────────────────────────────
// Paginated audit log — admin only
auditRoutes.get("/", requireApiKey, async (req: Request, res: Response) => {
  try {
    const limit  = Math.min(Number(req.query.limit  ?? 50), 200);
    const offset = Number(req.query.offset ?? 0);

    const entries = await queryAllAudit(limit, offset);
    ok(res, { entries, limit, offset, total: entries.length });
  } catch (err) {
    fail(res, (err as Error).message, 500);
  }
});