import app from "./app";
import { initDB, closeDB } from "./db/database";
import { logger } from "./utils/logger";

const PORT = process.env.PORT ?? 3001;

async function start() {
  try {
    // Initialize PostgreSQL connection pool + run migrations
    await initDB();

    const server = app.listen(PORT, () => {
      logger.info(`✅ Server running on http://localhost:${PORT}`);
      logger.info(`   ENV: ${process.env.NODE_ENV ?? "development"}`);
    });

    // Graceful shutdown
    const shutdown = async () => {
      logger.info("🛑 Shutting down...");
      server.close(async () => {
        await closeDB();
        process.exit(0);
      });
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT",  shutdown);

  } catch (err) {
    logger.error("❌ Failed to start server:", err);
    process.exit(1);
  }
}

start();