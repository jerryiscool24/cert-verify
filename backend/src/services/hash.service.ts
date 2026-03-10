import crypto from "crypto";
import { ethers } from "ethers";

/**
 * Hash a file buffer with SHA-256 and return it as a bytes32 hex string
 * ready to be passed directly to the smart contract.
 */
export function hashBuffer(buffer: Buffer): string {
  const hex = crypto.createHash("sha256").update(buffer).digest("hex");
  return "0x" + hex; // bytes32 hex — matches Solidity bytes32
}

/**
 * Convert a plain hex hash string to ethers bytes32 format.
 */
export function toBytes32(hash: string): string {
  if (!hash.startsWith("0x")) hash = "0x" + hash;
  return ethers.zeroPadValue(hash, 32);
}

/**
 * Validate that a string looks like a valid SHA-256 / bytes32 hash.
 */
export function isValidHash(hash: string): boolean {
  return /^0x[0-9a-fA-F]{64}$/.test(hash);
}