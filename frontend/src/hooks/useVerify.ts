import { useQuery } from '@tanstack/react-query';
import { verifyCert } from '../api/certificates';

export function useVerify(hash: string | null) {
  return useQuery({
    queryKey: ['verify', hash],
    queryFn: () => verifyCert(hash!),
    enabled: !!hash,
    staleTime: 30_000,
    retry: false,
  });
}
