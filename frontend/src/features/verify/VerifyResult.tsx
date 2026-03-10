import type { VerifyResponse } from '../../types';
import { StatusBadge } from '../../components/ui/Badge';
import { HashDisplay } from '../../components/HashDisplay';
import { QRCodeCard } from '../../components/QRCodeCard';
import { Card } from '../../components/ui/Card';
import { formatDate } from '../../lib/format';

interface VerifyResultProps {
  result: VerifyResponse;
}

export function VerifyResult({ result }: VerifyResultProps) {
  const { status, certificate: cert, revocation, hash, txHash } = result;
  const verifyUrl = `${window.location.origin}/?hash=${hash}`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <StatusBadge status={status} />
        <span className="text-sm text-gray-500">
          {status === 'VALID' && 'This certificate is authentic and active.'}
          {status === 'REVOKED' && 'This certificate has been revoked.'}
          {status === 'EXPIRED' && 'This certificate has expired.'}
          {status === 'NOT_FOUND' && 'No certificate found for this hash.'}
        </span>
      </div>

      <HashDisplay hash={hash} label="Document Hash" />

      {cert && (
        <Card>
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Certificate Details</h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div>
              <dt className="text-gray-500">Type</dt>
              <dd className="font-medium text-gray-900">{cert.docType}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Issued</dt>
              <dd className="font-medium text-gray-900">{formatDate(cert.issuedAt)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-gray-500">Issuer</dt>
              <dd className="font-mono text-xs text-gray-800 break-all">{cert.issuer}</dd>
            </div>
            {cert.expiresAt > 0 && (
              <div>
                <dt className="text-gray-500">Expires</dt>
                <dd className="font-medium text-gray-900">{formatDate(cert.expiresAt)}</dd>
              </div>
            )}
            {cert.metadataURI && (
              <div className="sm:col-span-2">
                <dt className="text-gray-500">Metadata URI</dt>
                <dd className="text-xs text-indigo-600 break-all">
                  <a href={cert.metadataURI} target="_blank" rel="noreferrer">{cert.metadataURI}</a>
                </dd>
              </div>
            )}
            {txHash && (
              <div className="sm:col-span-2">
                <dt className="text-gray-500">Transaction</dt>
                <dd className="font-mono text-xs text-gray-800 break-all">{txHash}</dd>
              </div>
            )}
          </dl>
        </Card>
      )}

      {revocation && (
        <Card className="border-red-200 bg-red-50">
          <h3 className="text-sm font-semibold text-red-800 mb-3">Revocation Details</h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div>
              <dt className="text-red-600">Revoked on</dt>
              <dd className="font-medium text-red-900">{formatDate(revocation.revokedAt)}</dd>
            </div>
            <div>
              <dt className="text-red-600">Reason</dt>
              <dd className="font-medium text-red-900">{revocation.reason}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-red-600">Revoked by</dt>
              <dd className="font-mono text-xs text-red-800 break-all">{revocation.revokedBy}</dd>
            </div>
          </dl>
        </Card>
      )}

      {(status === 'VALID' || status === 'REVOKED' || status === 'EXPIRED') && (
        <div className="flex justify-center">
          <QRCodeCard value={verifyUrl} hash={hash} />
        </div>
      )}
    </div>
  );
}
