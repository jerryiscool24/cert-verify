import { useState, useEffect } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { AuditTable } from '../features/audit/AuditTable';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { useAuditByHash, useAuditList } from '../hooks/useAudit';

export function AuditPage() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const [searchParams, setSearchParams] = useSearchParams();

  const [hashInput, setHashInput] = useState(searchParams.get('hash') ?? '');
  const [submittedHash, setSubmittedHash] = useState(searchParams.get('hash'));

  const byHash = useAuditByHash(isAdmin ? null : submittedHash);
  const adminList = useAuditList(50, 0);

  useEffect(() => {
    const h = searchParams.get('hash');
    if (h && h !== submittedHash) setSubmittedHash(h);
  }, [searchParams]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = hashInput.trim();
    setSubmittedHash(trimmed || null);
    if (trimmed) setSearchParams({ hash: trimmed }, { replace: true });
    else setSearchParams({}, { replace: true });
  }

  const query = isAdmin ? adminList : byHash;

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 flex flex-col gap-8">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-2xl font-bold text-gray-900">Audit Trail</h1>
          {isAdmin && <Badge variant="indigo">Admin</Badge>}
        </div>
        <p className="text-sm text-gray-500">
          {isAdmin
            ? 'Full audit log of all certificate actions.'
            : 'View the complete history for a specific document hash.'}
        </p>
      </div>

      {!isAdmin && (
        <Card>
          <form onSubmit={handleSearch} className="flex gap-3">
            <Input
              placeholder="0x..."
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={!hashInput.trim()}>
              Search
            </Button>
          </form>
        </Card>
      )}

      {query.isFetching && (
        <div className="flex justify-center py-8">
          <Spinner size="lg" className="text-indigo-600" />
        </div>
      )}

      {query.error && !query.isFetching && (
        <Card className="border-red-200 bg-red-50">
          <p className="text-sm text-red-700">{query.error.message}</p>
        </Card>
      )}

      {query.data && !query.isFetching && (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-gray-500">{query.data.length} entries</p>
          <AuditTable entries={query.data} />
        </div>
      )}
    </div>
  );
}
