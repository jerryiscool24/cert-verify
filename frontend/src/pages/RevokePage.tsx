import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RevokeForm } from '../features/revoke/RevokeForm';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { HashDisplay } from '../components/HashDisplay';
import type { RevokeResponse } from '../types';

export function RevokePage() {
  const [searchParams] = useSearchParams();
  const [result, setResult] = useState<RevokeResponse | null>(null);
  const defaultHash = searchParams.get('hash') ?? '';

  return (
    <div className="max-w-2xl mx-auto py-10 px-4 flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-gray-900">Revoke Certificate</h1>
            <Badge variant="red">Admin</Badge>
          </div>
          <p className="text-sm text-gray-500">
            Permanently revoke a registered certificate on the blockchain.
          </p>
        </div>
      </div>

      {result ? (
        <Card className="border-red-200">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-red-700">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              <span className="font-semibold">Certificate revoked</span>
            </div>
            <HashDisplay hash={result.docHash} label="Document Hash" />
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-gray-500">Block</dt>
                <dd className="font-medium">{result.blockNumber}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Reason</dt>
                <dd className="font-medium">{result.reason}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-gray-500">Transaction</dt>
                <dd className="font-mono text-xs break-all">{result.txHash}</dd>
              </div>
            </dl>
          </div>
        </Card>
      ) : (
        <Card>
          <RevokeForm onSuccess={setResult} defaultHash={defaultHash} />
        </Card>
      )}
    </div>
  );
}
