import { useMutation } from '@tanstack/react-query';
import { hashFile } from '../api/certificates';

export function useHashFile() {
  return useMutation({
    mutationFn: (file: File) => hashFile(file),
  });
}
