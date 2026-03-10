# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

`cert-verify` is a pnpm monorepo with three active workspaces:

| Workspace | Stack | Purpose |
|-----------|-------|---------|
| `backend/` | Express 5, TypeScript, ethers.js, PostgreSQL | REST API — hashing, on-chain registration/revocation/verification, audit log |
| `frontend/` | React 19, TypeScript, Vite, Tailwind CSS v4 | SPA — verify, register, revoke, audit UI |
| `contracts/` | Solidity 0.8.20, Hardhat, OpenZeppelin | `CertificateRegistry` smart contract on Polygon Amoy |

`shared/` exists in the workspace config but is currently empty.

## Commands

### Root (all workspaces in parallel)
```bash
pnpm dev          # start backend + frontend dev servers concurrently
pnpm build        # build all workspaces
pnpm typecheck    # typecheck all workspaces
pnpm test         # run all workspace tests
```

### Backend (`cd backend`)
```bash
pnpm dev          # nodemon + ts-node with tsconfig-paths (port 3001)
pnpm build        # tsc → dist/
pnpm start        # run compiled dist/server.js
pnpm test         # jest --forceExit
pnpm typecheck
```

### Frontend (`cd frontend`)
```bash
pnpm dev          # Vite dev server (port 5173, proxies /api → localhost:3001)
pnpm build        # tsc -b && vite build
pnpm typecheck
pnpm lint
```

### Contracts (`cd contracts`)
```bash
pnpm compile          # hardhat compile → artifacts/
pnpm test             # hardhat test (mocha)
pnpm deploy:local     # deploy to local hardhat node
pnpm deploy:amoy      # deploy to Polygon Amoy testnet
```

After deploying, copy the ABI to the backend:
```bash
cp contracts/artifacts/contracts/CertificateRegistry.sol/CertificateRegistry.json backend/abis/
```

## Environment Variables

**`backend/.env`**
```
PORT=3001
CONTRACT_ADDRESS=   # deployed CertificateRegistry address
AMOY_RPC_URL=       # defaults to https://rpc-amoy.polygon.technology
PRIVATE_KEY=        # 0x-prefixed wallet private key for signing transactions
API_KEY=            # bearer token for protected routes (register, revoke, audit list)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cert_verify
DB_USER=
DB_PASSWORD=
```

**`frontend/.env`**
```
VITE_API_URL=    # leave empty in dev (Vite proxy handles /api → localhost:3001)
VITE_API_KEY=    # must match backend API_KEY
```

## Architecture

### Request Flow

```
File upload → backend SHA-256 hash (bytes32) → ethers.js → CertificateRegistry on Polygon Amoy
                                                           → audit entry in PostgreSQL

Verify → CertificateRegistry.verify(hash) → "VALID" | "REVOKED" | "EXPIRED" | "NOT_FOUND"
       → audit entry in PostgreSQL
```

### Backend (`backend/src/`)

- **Entry**: `server.ts` → `app.ts` (Express setup)
- **Auth**: `middleware/auth.middleware.ts` — `requireApiKey` validates `Authorization: Bearer` against `process.env.API_KEY`; used on register, revoke, and audit-list routes
- **File uploads**: `middleware/upload.middleware.ts` — multer memory storage, field name **`document`**, 10 MB max, accepts PDF/PNG/JPEG/DOCX
- **Blockchain**: `services/blockchain.service.ts` — ethers.js contract calls; chain timestamps are `bigint` and must be converted with `Number()` before `res.json()`
- **Hashing**: `services/hash.service.ts` — SHA-256 → `0x` + 64 hex chars (bytes32)
- **Database**: `db/database.ts` — PostgreSQL pool; auto-creates `audit_log` table on startup
- **Response helpers**: `utils/response.ts` — `ok(res, data)` / `fail(res, message, status)`
- **Types**: `types/index.ts` — shared interfaces; timestamp fields use `number` (not `bigint`) for JSON serialization

### Frontend (`frontend/src/`)

- **API key**: `api/client.ts` reads `VITE_API_KEY` from env and injects `Authorization: Bearer` on every request — no apiKey params in hooks or components
- **Hooks** (`hooks/`): React Query wrappers — `useVerify`, `useHashFile`, `useRegister`, `useRevoke`, `useAuditByHash`, `useAuditList`
- **Feature components** (`features/`): domain-scoped UI, one subdirectory per page; not reused cross-page
- **UI primitives** (`components/ui/`): `Button`, `Card`, `Badge`/`StatusBadge`, `Input`/`Textarea`, `Spinner`
- **Routing**: React Router v7, routes defined in `App.tsx`

| Route | Page | Notes |
|-------|------|-------|
| `/` | VerifyPage | public; `?hash=` param auto-triggers verify |
| `/audit` | AuditPage | public; search by hash |
| `/admin/register` | RegisterPage | uses `VITE_API_KEY` |
| `/admin/revoke` | RevokePage | uses `VITE_API_KEY` |
| `/admin/audit` | AuditPage (full list) | uses `VITE_API_KEY` |

### Smart Contract (`contracts/contracts/CertificateRegistry.sol`)

OpenZeppelin `AccessControl` + `Pausable`. `ISSUER_ROLE` required for `register()`, `revoke()`, `updateMetadata()`. Read functions (`verify()`, `isRegistered()`) are public. The ABI must exist at `backend/abis/CertificateRegistry.json` for the backend to start.
