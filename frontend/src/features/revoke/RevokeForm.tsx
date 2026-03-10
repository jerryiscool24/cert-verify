import { useState } from 'react';
import { Input, Textarea } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useRevoke } from '../../hooks/useRevoke';
import type { RevokeResponse } from '../../types';
import toast from 'react-hot-toast';

interface RevokeFormProps {
  onSuccess: (result: RevokeResponse) => void;
  defaultHash?: string;
}

export function RevokeForm({ onSuccess, defaultHash = '' }: RevokeFormProps) {
  const [hash, setHash] = useState(defaultHash);
  const [reason, setReason] = useState('');
  const [confirming, setConfirming] = useState(false);
  const { mutate: revoke, isPending } = useRevoke();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!confirming) {
      setConfirming(true);
      return;
    }
    revoke(
      { hash: hash.trim(), reason },
      {
        onSuccess: (res) => {
          toast.success('Certificate revoked');
          onSuccess(res);
        },
        onError: (err) => {
          toast.error(err.message);
          setConfirming(false);
        },
      }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Input
        label="Document Hash"
        placeholder="0x..."
        value={hash}
        onChange={(e) => { setHash(e.target.value); setConfirming(false); }}
        required
      />

      <Textarea
        label="Reason for Revocation"
        placeholder="e.g. Certificate issued in error"
        value={reason}
        onChange={(e) => { setReason(e.target.value); setConfirming(false); }}
        rows={3}
        required
      />

      {confirming && !isPending && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
          <strong>Confirm revocation?</strong> This action is permanent and cannot be undone.
          Click again to confirm.
        </div>
      )}

      <div className="flex gap-3">
        {confirming && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => setConfirming(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          variant="danger"
          loading={isPending}
          disabled={!hash.trim() || !reason}
          className="flex-1"
        >
          {confirming ? 'Confirm Revoke' : 'Revoke Certificate'}
        </Button>
      </div>
    </form>
  );
}
