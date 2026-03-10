# CertVerify

A blockchain-based document certificate verification system. Issue, verify, and revoke tamper-proof certificate hashes on the Polygon Amoy testnet — with a full audit trail stored in PostgreSQL.

## How It Works

1. **Register** — Upload a document (PDF, PNG, JPEG, DOCX). The backend hashes it with SHA-256 and registers the hash on-chain via `CertificateRegistry.register()`. The original file is never stored.
2. **Verify** — Upload the same document or paste its hash. The contract returns `VALID`, `REVOKED`, `EXPIRED`, or `NOT_FOUND`.
3. **Revoke** — Permanently mark a certificate as revoked with a reason.
4. Every register, revoke, and verify action is logged to a PostgreSQL audit trail.

## Monorepo Structure

```
cert-verify/
├── backend/      Express 5 + TypeScript REST API
├── frontend/     React 19 + Vite SPA
├── contracts/    Solidity 0.8.20 smart contract (Hardhat)
└── shared/       (reserved, currently empty)
```

## Prerequisites

- Node.js ≥ 18, pnpm ≥ 8
- PostgreSQL running locally
- A funded Polygon Amoy testnet wallet ([faucet](https://faucet.polygon.technology/))

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment

**`backend/.env`**
```env
PORT=3001
CONTRACT_ADDRESS=       # from deployment step below
AMOY_RPC_URL=           # defaults to https://rpc-amoy.polygon.technology
PRIVATE_KEY=            # 0x-prefixed wallet private key
API_KEY=                # choose any secret string for admin endpoints
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cert_verify
DB_USER=
DB_PASSWORD=
```

**`frontend/.env`**
```env
VITE_API_URL=           # leave empty in dev (Vite proxy handles it)
VITE_API_KEY=           # must match backend API_KEY
```

**`contracts/.env`** (only needed for deployment)
```env
PRIVATE_KEY=
AMOY_RPC_URL=
```

### 3. Deploy the smart contract

```bash
cd contracts
pnpm compile
pnpm deploy:amoy
```

The deploy script prints `CONTRACT_ADDRESS=0x...` — copy it into `backend/.env`.

Then copy the ABI to the backend:

```bash
cp contracts/artifacts/contracts/CertificateRegistry.sol/CertificateRegistry.json backend/abis/
```

### 4. Run the app

```bash
pnpm dev   # starts backend (port 3001) + frontend (port 5173) concurrently
```

## API Reference

All responses follow `{ success: true, data: ... }` or `{ success: false, error: "..." }`.

Protected endpoints require `Authorization: Bearer <API_KEY>`.

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/certificates/register` | ✅ | Upload file → hash → register on-chain |
| `GET` | `/api/certificates/verify/:hash` | — | Verify a document hash |
| `POST` | `/api/certificates/hash` | — | Hash a file without registering |
| `POST` | `/api/certificates/revoke/:hash` | ✅ | Revoke a registered certificate |
| `GET` | `/api/audit/:hash` | — | Audit history for a specific hash |
| `GET` | `/api/audit` | ✅ | Paginated full audit log |
| `GET` | `/api/health` | — | Health check |

File uploads use the field name `document` (multipart/form-data). Max 10 MB. Accepted types: PDF, PNG, JPEG, DOCX.

## Frontend Routes

| Route | Description |
|-------|-------------|
| `/` | Verify a certificate — drop file or paste hash |
| `/audit` | Search audit history by document hash |
| `/admin/register` | Register a new certificate |
| `/admin/revoke` | Revoke an existing certificate |
| `/admin/audit` | Full paginated audit log |

## Smart Contract

**`CertificateRegistry`** on Polygon Amoy — deployed address in `backend/.env`.

- `ISSUER_ROLE` — can register, revoke, update metadata
- `DEFAULT_ADMIN_ROLE` — can grant/revoke roles and pause the contract
- `verify(bytes32 docHash)` — public, returns `(Certificate, RevocationRecord, status)`

After deployment, contract info is saved to `contracts/deployments/<network>.json`.

## Commands

```bash
# Root
pnpm dev          # run all workspaces
pnpm build        # build all workspaces
pnpm typecheck    # typecheck all workspaces
pnpm test         # test all workspaces

# Per workspace (cd backend | frontend | contracts)
pnpm dev
pnpm test
pnpm typecheck
```
