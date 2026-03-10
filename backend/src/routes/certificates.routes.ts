import { Router, Request, Response, IRouter } from "express";
import crypto from "crypto";
import { upload }               from "../middleware/upload.middleware";
import { requireApiKey }        from "../middleware/auth.middleware";
import { hashBuffer, isValidHash } from "../services/hash.service";
import { registerCertificate, verifyCertificate, revokeCertificate } from "../services/blockchain.service";
import { insertAudit }          from "../db/database";
import { ok, fail }             from "../utils/response";
import { RegisterBody, RevokeBody } from "../types";

export const certificateRoutes: IRouter = Router();

// ── POST /api/certificates/register ──────────────────────────────
// Upload a file → hash it → register hash on-chain
// Protected: requires Authorization: Bearer <API_KEY>
certificateRoutes.post(
  "/register",
  requireApiKey,
  upload.single("document"),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        fail(res, "No file uploaded. Send a PDF, PNG, JPEG or DOCX as 'document'");
        return;
      }

      const { docType = "DOCUMENT", metadataURI = "", expiresAt = 0 } =
        req.body as RegisterBody;

      // Hash the file buffer
      const docHash = hashBuffer(req.file.buffer);

      // Register on-chain
      const receipt = await registerCertificate(docHash, docType, metadataURI, Number(expiresAt));

      // Write to audit log
      await insertAudit({
        id:      crypto.randomUUID(),
        action:  "REGISTER",
        docHash,
        txHash:  receipt.hash,
        actor:   receipt.from,
        gasUsed: receipt.gasUsed.toString(),
      });

      ok(res, {
        docHash,
        txHash:      receipt.hash,
        blockNumber: receipt.blockNumber,
        docType,
        metadataURI,
      }, 201);
    } catch (err) {
      fail(res, (err as Error).message, 500);
    }
  }
);

// ── GET /api/certificates/verify/:hash ───────────────────────────
// Public — anyone can verify a hash
certificateRoutes.get(
  "/verify/:hash",
  async (req: Request, res: Response) => {
    try {
      const hash = req.params.hash as string;

      if (!isValidHash(hash)) {
        fail(res, "Invalid hash format. Expected 0x followed by 64 hex characters");
        return;
      }

      const result = await verifyCertificate(hash);

      // Log every verification to audit trail
      await insertAudit({
        id:     crypto.randomUUID(),
        action: "VERIFY",
        docHash: hash,
        txHash:  "",
        actor:   req.ip ?? "unknown",
      });

      ok(res, result);
    } catch (err) {
      fail(res, (err as Error).message, 500);
    }
  }
);

// ── POST /api/certificates/hash ───────────────────────────────────
// Hash a file without registering — useful for client-side preview
// Public endpoint
certificateRoutes.post(
  "/hash",
  upload.single("document"),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        fail(res, "No file uploaded");
        return;
      }

      const docHash = hashBuffer(req.file.buffer);

      ok(res, {
        docHash,
        filename:  req.file.originalname,
        size:      req.file.size,
        mimeType:  req.file.mimetype,
        algorithm: "SHA-256",
      });
    } catch (err) {
      fail(res, (err as Error).message, 500);
    }
  }
);

// ── POST /api/certificates/revoke/:hash ──────────────────────────
// Revoke a registered certificate
// Protected: requires Authorization: Bearer <API_KEY>
certificateRoutes.post(
  "/revoke/:hash",
  requireApiKey,
  async (req: Request, res: Response) => {
    try {
      const hash = req.params.hash as string;
      const { reason = "No reason provided" } = req.body as RevokeBody;

      if (!isValidHash(hash)) {
        fail(res, "Invalid hash format");
        return;
      }

      const receipt = await revokeCertificate(hash, reason);

      await insertAudit({
        id:      crypto.randomUUID(),
        action:  "REVOKE",
        docHash: hash,
        txHash:  receipt.hash,
        actor:   receipt.from,
        gasUsed: receipt.gasUsed.toString(),
      });

      ok(res, {
        docHash: hash,
        txHash:  receipt.hash,
        blockNumber: receipt.blockNumber,
        reason,
      });
    } catch (err) {
      fail(res, (err as Error).message, 500);
    }
  }
);