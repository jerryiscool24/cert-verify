import { apiFetch } from './client';
import type { HashResponse, VerifyResponse, RegisterResponse, RevokeResponse } from '../types';

export function hashFile(file: File): Promise<HashResponse> {
  const form = new FormData();
  form.append('document', file);
  return apiFetch<HashResponse>('/api/certificates/hash', {
    method: 'POST',
    body: form,
  });
}

export function verifyCert(hash: string): Promise<VerifyResponse> {
  return apiFetch<VerifyResponse>(`/api/certificates/verify/${hash}`);
}

export interface RegisterOpts {
  docType: string;
  metadataURI?: string;
  expiresAt?: number;
}

export function registerCert(file: File, opts: RegisterOpts): Promise<RegisterResponse> {
  const form = new FormData();
  form.append('document', file);
  form.append('docType', opts.docType);
  if (opts.metadataURI) form.append('metadataURI', opts.metadataURI);
  if (opts.expiresAt) form.append('expiresAt', String(opts.expiresAt));
  return apiFetch<RegisterResponse>('/api/certificates/register', {
    method: 'POST',
    body: form,
  });
}

export function revokeCert(hash: string, reason: string): Promise<RevokeResponse> {
  return apiFetch<RevokeResponse>(`/api/certificates/revoke/${hash}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  });
}
