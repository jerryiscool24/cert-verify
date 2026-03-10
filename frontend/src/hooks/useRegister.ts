import { useMutation } from '@tanstack/react-query';
import { registerCert } from '../api/certificates';
import type { RegisterOpts } from '../api/certificates';

interface RegisterVars {
  file: File;
  opts: RegisterOpts;
}

export function useRegister() {
  return useMutation({
    mutationFn: ({ file, opts }: RegisterVars) => registerCert(file, opts),
  });
}
