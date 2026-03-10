import { useState } from 'react';
import { FileDropzone } from '../../components/FileDropzone';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useHashFile } from '../../hooks/useHashFile';

interface VerifyFormProps {
  onHash: (hash: string) => void;
}

type Tab = 'file' | 'hash';

export function VerifyForm({ onHash }: VerifyFormProps) {
  const [tab, setTab] = useState<Tab>('file');
  const [file, setFile] = useState<File | null>(null);
  const [hashInput, setHashInput] = useState('');
  const { mutate: hashFile, isPending } = useHashFile();

  function handleFile(f: File) {
    setFile(f);
    hashFile(f, {
      onSuccess: (res) => onHash(res.docHash),
    });
  }

  function handleHashSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = hashInput.trim();
    if (trimmed) onHash(trimmed);
  }

  return (
    <div>
      <div className="flex border-b border-gray-200 mb-6">
        {(['file', 'hash'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              tab === t
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'file' ? 'Upload File' : 'Enter Hash'}
          </button>
        ))}
      </div>

      {tab === 'file' ? (
        <FileDropzone onFile={handleFile} file={file} disabled={isPending} />
      ) : (
        <form onSubmit={handleHashSubmit} className="flex flex-col gap-4">
          <Input
            label="Document Hash"
            placeholder="0x..."
            value={hashInput}
            onChange={(e) => setHashInput(e.target.value)}
            hint="Enter the 0x-prefixed SHA-256 hash of the document"
          />
          <Button type="submit" disabled={!hashInput.trim()}>
            Verify
          </Button>
        </form>
      )}

      {isPending && (
        <p className="mt-3 text-sm text-gray-500 text-center">Hashing file…</p>
      )}
    </div>
  );
}
