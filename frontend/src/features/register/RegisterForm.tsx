import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useRegister } from '../../hooks/useRegister';
import type { RegisterResponse } from '../../types';
import toast from 'react-hot-toast';

interface RegisterFormProps {
  onSuccess: (result: RegisterResponse) => void;
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState('');
  const [metadataURI, setMetadataURI] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  const { mutate: register, isPending } = useRegister();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !docType) return;

    const opts = {
      docType,
      metadataURI: metadataURI || undefined,
      expiresAt: expiresAt ? Math.floor(new Date(expiresAt).getTime() / 1000) : undefined,
    };

    register(
      { file, opts },
      {
        onSuccess: (res) => {
          toast.success('Certificate registered on-chain');
          onSuccess(res);
        },
        onError: (err) => toast.error(err.message),
      }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <FileDropzone onFile={setFile} file={file} disabled={isPending} />

      <Input
        label="Document Type"
        placeholder="e.g. DIPLOMA, LICENSE, CERTIFICATE"
        value={docType}
        onChange={(e) => setDocType(e.target.value)}
        required
      />

      <Input
        label="Metadata URI"
        placeholder="https://... or ipfs://..."
        value={metadataURI}
        onChange={(e) => setMetadataURI(e.target.value)}
        hint="Optional link to off-chain document details"
      />

      <Input
        label="Expiry Date"
        type="date"
        value={expiresAt}
        onChange={(e) => setExpiresAt(e.target.value)}
        hint="Optional — leave blank for no expiry"
      />

      <Button
        type="submit"
        loading={isPending}
        disabled={!file || !docType}
      >
        Register Certificate
      </Button>
    </form>
  );
}
