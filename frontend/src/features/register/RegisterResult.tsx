import type { RegisterResponse } from '../../types';
import { Card } from '../../components/ui/Card';
import { HashDisplay } from '../../components/HashDisplay';
import { QRCodeCard } from '../../components/QRCodeCard';

interface RegisterResultProps {
  result: RegisterResponse;
}

export function RegisterResult({ result }: RegisterResultProps) {
  const verifyUrl = `${window.location.origin}/?hash=${result.docHash}`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2 text-green-700">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="font-semibold">Certificate registered on-chain</span>
      </div>

      <HashDisplay hash={result.docHash} label="Document Hash" />

      <Card>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div>
            <dt className="text-gray-500">Document Type</dt>
            <dd className="font-medium text-gray-900">{result.docType}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Block Number</dt>
            <dd className="font-medium text-gray-900">{result.blockNumber}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-gray-500">Transaction Hash</dt>
            <dd className="font-mono text-xs text-gray-800 break-all">{result.txHash}</dd>
          </div>
          {result.metadataURI && (
            <div className="sm:col-span-2">
              <dt className="text-gray-500">Metadata URI</dt>
              <dd className="text-xs text-indigo-600 break-all">
                <a href={result.metadataURI} target="_blank" rel="noreferrer">{result.metadataURI}</a>
              </dd>
            </div>
          )}
        </dl>
      </Card>

      <div className="flex justify-center">
        <QRCodeCard value={verifyUrl} hash={result.docHash} />
      </div>
    </div>
  );
}
