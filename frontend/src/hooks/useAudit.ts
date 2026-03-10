import { useQuery } from '@tanstack/react-query';
import { getAuditByHash, getAuditList } from '../api/audit';

export function useAuditByHash(hash: string | null) {
  return useQuery({
    queryKey: ['audit', hash],
    queryFn: () => getAuditByHash(hash!),
    enabled: !!hash,
    staleTime: 30_000,
  });
}

export function useAuditList(limit = 50, offset = 0) {
  return useQuery({
    queryKey: ['audit-list', limit, offset],
    queryFn: () => getAuditList(limit, offset),
    staleTime: 30_000,
  });
}
