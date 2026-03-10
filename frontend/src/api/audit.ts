import { apiFetch } from './client';
import type { AuditEntry } from '../types';

export function getAuditByHash(hash: string): Promise<AuditEntry[]> {
  return apiFetch<AuditEntry[]>(`/api/audit/${hash}`);
}

export function getAuditList(limit = 50, offset = 0): Promise<AuditEntry[]> {
  return apiFetch<AuditEntry[]>(`/api/audit?limit=${limit}&offset=${offset}`);
}
