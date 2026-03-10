import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { VerifyForm } from '../features/verify/VerifyForm';
import { VerifyResult } from '../features/verify/VerifyResult';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { useVerify } from '../hooks/useVerify';

export function VerifyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hash, setHash] = useState<string | null>(searchParams.get('hash'));
  const { data, isFetching, error } = useVerify(hash);

  function handleHash(h: string) {
    setHash(h);
    setSearchParams({ hash: h }, { replace: true });
  }

  useEffect(() => {
    const h = searchParams.get('hash');
    if (h && h !== hash) setHash(h);
  }, [searchParams]);

  return (
    <div className="max-w-2xl mx-auto py-10 px-4 flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Verify Certificate</h1>
        <p className="mt-1 text-sm text-gray-500">
          Upload a document or enter its hash to check its blockchain status.
        </p>
      </div>

      <Card>
        <VerifyForm onHash={handleHash} />
      </Card>

      {isFetching && (
        <div className="flex justify-center py-8">
          <Spinner size="lg" className="text-indigo-600" />
        </div>
      )}

      {error && !isFetching && (
        <Card className="border-red-200 bg-red-50">
          <p className="text-sm text-red-700">{error.message}</p>
        </Card>
      )}

      {data && !isFetching && (
        <Card>
          <VerifyResult result={data} />
        </Card>
      )}
    </div>
  );
}
