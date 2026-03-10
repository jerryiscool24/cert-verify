import { ethers, ContractTransactionReceipt } from "ethers";
import path from "path";
import fs from "fs";
import { logger } from "../utils/logger";
import { VerifyResponse, VerifyStatus } from "../types";

// ── Load ABI ─────────────────────────────────────────────────────
const ABI_PATH = path.join(__dirname, "../../abis/CertificateRegistry.json");

function loadABI() {
  if (!fs.existsSync(ABI_PATH)) {
    throw new Error(
      `ABI not found at ${ABI_PATH}.\nRun: cp contracts/artifacts/contracts/CertificateRegistry.sol/CertificateRegistry.json backend/abis/`
    );
  }
  const raw = JSON.parse(fs.readFileSync(ABI_PATH, "utf-8"));
  // Hardhat artifact has { abi: [...] }, raw ABI is just [...]
  return raw.abi ?? raw;
}

// ── Provider + Signer ────────────────────────────────────────────
function getProvider(): ethers.JsonRpcProvider {
  const rpcUrl = process.env.AMOY_RPC_URL ?? "https://rpc-amoy.polygon.technology";
  return new ethers.JsonRpcProvider(rpcUrl);
}

function getSigner(): ethers.Wallet {
  const key = process.env.PRIVATE_KEY;
  if (!key) throw new Error("PRIVATE_KEY is not set in .env");
  return new ethers.Wallet(key, getProvider());
}

function getContract(withSigner = false) {
  const address = process.env.CONTRACT_ADDRESS;
  if (!address) throw new Error("CONTRACT_ADDRESS is not set in .env");
  const runner = withSigner ? getSigner() : getProvider();
  return new ethers.Contract(address, loadABI(), runner);
}

// ── Service Functions ─────────────────────────────────────────────

/**
 * Register a document hash on-chain.
 */
export async function registerCertificate(
  docHash:     string,
  docType:     string,
  metadataURI: string,
  expiresAt:   number = 0
): Promise<ContractTransactionReceipt> {
  const contract = getContract(true);
  logger.info(`⛓  Registering hash ${docHash.slice(0, 10)}...`);

  const tx = await contract.register(docHash, docType, metadataURI, expiresAt);
  const receipt: ContractTransactionReceipt = await tx.wait();

  logger.info(`✅ Registered — tx: ${receipt.hash} block: ${receipt.blockNumber}`);
  return receipt;
}

/**
 * Verify a document hash — reads from chain (no gas needed).
 */
export async function verifyCertificate(docHash: string): Promise<VerifyResponse> {
  const contract = getContract(false);
  logger.info(`🔍 Verifying hash ${docHash.slice(0, 10)}...`);

  const [cert, revRecord, status] = await contract.verify(docHash);

  const resolvedStatus = status as VerifyStatus;
  const isRegistered = resolvedStatus !== "NOT_FOUND";

  return {
    hash:   docHash,
    status: resolvedStatus,
    certificate: isRegistered ? {
      issuer:      cert.issuer,
      issuedAt:    Number(cert.issuedAt),
      revoked:     cert.revoked,
      metadataURI: cert.metadataURI,
      docType:     cert.docType,
      expiresAt:   Number(cert.expiresAt),
    } : undefined,
    revocation: revRecord.revokedAt > 0n ? {
      revokedBy: revRecord.revokedBy,
      revokedAt: Number(revRecord.revokedAt),
      reason:    revRecord.reason,
    } : undefined,
  };
}

/**
 * Revoke a certificate on-chain.
 */
export async function revokeCertificate(
  docHash: string,
  reason:  string
): Promise<ContractTransactionReceipt> {
  const contract = getContract(true);
  logger.info(`🚫 Revoking hash ${docHash.slice(0, 10)}...`);

  const tx = await contract.revoke(docHash, reason);
  const receipt: ContractTransactionReceipt = await tx.wait();

  logger.info(`✅ Revoked — tx: ${receipt.hash}`);
  return receipt;
}