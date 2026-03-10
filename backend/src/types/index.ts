export interface CertificateRecord {
  issuer:      string;
  issuedAt:    number;
  revoked:     boolean;
  metadataURI: string;
  docType:     string;
  expiresAt:   number;
}

export interface RevocationRecord {
  revokedBy: string;
  revokedAt: number;
  reason:    string;
}

export type VerifyStatus = "VALID" | "REVOKED" | "EXPIRED" | "NOT_FOUND";

export interface VerifyResponse {
  hash:         string;
  status:       VerifyStatus;
  certificate?: CertificateRecord;
  revocation?:  RevocationRecord;
  blockNumber?: number;
  txHash?:      string;
}

export interface AuditEntry {
  id:        string;
  action:    "REGISTER" | "REVOKE" | "VERIFY";
  docHash:   string;
  txHash:    string;
  actor:     string;
  timestamp: number;
  gasUsed?:  string;
}

export interface RegisterBody {
  docType:     string;
  metadataURI?: string;
  expiresAt?:  number;
}

export interface RevokeBody {
  reason: string;
}

export interface ApiSuccess<T = unknown> {
  success: true;
  data:    T;
}

export interface ApiError {
  success: false;
  error:   string;
}