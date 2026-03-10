import { Pool, PoolClient } from "pg";
import { logger } from "../utils/logger";
import { AuditEntry } from "../types";

// ── Connection Pool ───────────────────────────────────────────────
let pool: Pool;

export function getPool(): Pool {
  if (!pool) throw new Error("Database not initialized — call initDB() first");
  return pool;
}

export async function initDB(): Promise<void> {
  pool = new Pool({
    host:     process.env.DB_HOST     ?? "localhost",
    port:     Number(process.env.DB_PORT ?? 5432),
    database: process.env.DB_NAME     ?? "cert_verify",
    user:     process.env.DB_USER     ?? "postgres",
    password: process.env.DB_PASSWORD ?? "",
    max:      10,
    idleTimeoutMillis:      30_000,
    connectionTimeoutMillis: 2_000,
  });

  // Test connection
  const client: PoolClient = await pool.connect();
  try {
    await client.query("SELECT NOW()");
    logger.info("✅ PostgreSQL connected");
  } finally {
    client.release();
  }

  await runMigrations();
}

// ── Schema ────────────────────────────────────────────────────────
async function runMigrations(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS audit_log (
      id         TEXT        PRIMARY KEY,
      action     TEXT        NOT NULL CHECK (action IN ('REGISTER', 'REVOKE', 'VERIFY')),
      doc_hash   TEXT        NOT NULL,
      tx_hash    TEXT        NOT NULL DEFAULT '',
      actor      TEXT        NOT NULL DEFAULT '',
      gas_used   TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_audit_doc_hash   ON audit_log(doc_hash);
    CREATE INDEX IF NOT EXISTS idx_audit_action     ON audit_log(action);
    CREATE INDEX IF NOT EXISTS idx_audit_created_at ON audit_log(created_at DESC);
  `);

  logger.info("✅ Database schema ready");
}

// ── Queries ───────────────────────────────────────────────────────

export async function insertAudit(entry: {
  id:       string;
  action:   string;
  docHash:  string;
  txHash:   string;
  actor:    string;
  gasUsed?: string;
}): Promise<void> {
  await pool.query(
    `INSERT INTO audit_log (id, action, doc_hash, tx_hash, actor, gas_used)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [entry.id, entry.action, entry.docHash, entry.txHash, entry.actor, entry.gasUsed ?? null]
  );
}

export async function queryAuditByHash(docHash: string): Promise<AuditEntry[]> {
  const result = await pool.query(
    `SELECT id, action, doc_hash, tx_hash, actor, gas_used, created_at
     FROM audit_log
     WHERE doc_hash = $1
     ORDER BY created_at DESC`,
    [docHash]
  );
  return result.rows.map(rowToEntry);
}

export async function queryAllAudit(limit = 50, offset = 0): Promise<AuditEntry[]> {
  const result = await pool.query(
    `SELECT id, action, doc_hash, tx_hash, actor, gas_used, created_at
     FROM audit_log
     ORDER BY created_at DESC
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
  return result.rows.map(rowToEntry);
}

export async function closeDB(): Promise<void> {
  if (pool) {
    await pool.end();
    logger.info("🔌 PostgreSQL pool closed");
  }
}

// ── Row mapper ────────────────────────────────────────────────────
function rowToEntry(row: Record<string, unknown>): AuditEntry {
  return {
    id:        row.id        as string,
    action:    row.action    as AuditEntry["action"],
    docHash:   row.doc_hash  as string,
    txHash:    row.tx_hash   as string,
    actor:     row.actor     as string,
    timestamp: new Date(row.created_at as string).getTime(),
    gasUsed:   row.gas_used  as string | undefined,
  };
}