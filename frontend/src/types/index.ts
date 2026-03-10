export type VerifyStatus = "VALID" | "REVOKED" | "EXPIRED" | "NOT_FOUND";

export interface CertificateRecord {
  issuer: string;
  issuedAt: number;
  revoked: boolean;
  metadataURI: string;
  docType: string;
  expiresAt: number;
}

export interface RevocationRecord {
  revokedBy: string;
  revokedAt: number;
  reason: string;
}

export interface VerifyResponse {
  hash: string;
  status: VerifyStatus;
  certificate?: CertificateRecord;
  revocation?: RevocationRecord;
  blockNumber?: number;
  txHash?: string;
}

export interface AuditEntry {
  id: string;
  action: "REGISTER" | "REVOKE" | "VERIFY";
  docHash: string;
  txHash: string;
  actor: string;
  timestamp: number;
  gasUsed?: string;
}

export interface HashResponse {
  docHash: string;
  filename: string;
  size: number;
  mimeType: string;
  algorithm: string;
}

export interface RegisterResponse {
  docHash: string;
  txHash: string;
  blockNumber: number;
  docType: string;
  metadataURI?: string;
}

export interface RevokeResponse {
  docHash: string;
  txHash: string;
  blockNumber: number;
  reason: string;
}
