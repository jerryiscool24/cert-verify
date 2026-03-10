import { useMutation } from '@tanstack/react-query';
import { revokeCert } from '../api/certificates';

interface RevokeVars {
  hash: string;
  reason: string;
}

export function useRevoke() {
  return useMutation({
    mutationFn: ({ hash, reason }: RevokeVars) => revokeCert(hash, reason),
  });
}
