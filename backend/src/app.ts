import "dotenv/config";
import express, { Express } from "express";
import cors from "cors";
import { certificateRoutes } from "./routes/certificates.routes";
import { auditRoutes } from "./routes/audit.routes";
import { healthRoutes } from "./routes/health.routes";
import { errorMiddleware } from "./middleware/error.middleware";
import { logger } from "./utils/logger";

const app: Express = express();

// ── Middleware ────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, _res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// ── Routes ────────────────────────────────────────────────────────
app.use("/api/certificates", certificateRoutes);
app.use("/api/audit",        auditRoutes);
app.use("/api/health",       healthRoutes);

// ── Error handler (must be last) ─────────────────────────────────
app.use(errorMiddleware);

export default app;