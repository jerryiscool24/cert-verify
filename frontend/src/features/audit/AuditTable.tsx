import type { AuditEntry } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { truncateHash, formatDate } from '../../lib/format';

interface AuditTableProps {
  entries: AuditEntry[];
}

const actionVariants: Record<AuditEntry['action'], 'green' | 'red' | 'indigo'> = {
  REGISTER: 'green',
  REVOKE: 'red',
  VERIFY: 'indigo',
};

export function AuditTable({ entries }: AuditTableProps) {
  if (entries.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-gray-500">
        No audit entries found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {['Action', 'Document Hash', 'Tx Hash', 'Actor', 'Timestamp'].map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {entries.map((entry) => (
            <tr key={entry.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 whitespace-nowrap">
                <Badge variant={actionVariants[entry.action]}>{entry.action}</Badge>
              </td>
              <td className="px-4 py-3 font-mono text-xs text-gray-700 whitespace-nowrap">
                {truncateHash(entry.docHash)}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-gray-500 whitespace-nowrap">
                {entry.txHash ? truncateHash(entry.txHash) : '—'}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-gray-500 whitespace-nowrap">
                {truncateHash(entry.actor)}
              </td>
              <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                {formatDate(entry.timestamp)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
