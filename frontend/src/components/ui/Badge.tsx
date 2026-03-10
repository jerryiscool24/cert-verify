import type { VerifyStatus } from '../../types';

interface StatusBadgeProps {
  status: VerifyStatus;
}

const statusStyles: Record<VerifyStatus, string> = {
  VALID: 'bg-green-100 text-green-800 ring-green-600/20',
  REVOKED: 'bg-red-100 text-red-800 ring-red-600/20',
  EXPIRED: 'bg-yellow-100 text-yellow-800 ring-yellow-600/20',
  NOT_FOUND: 'bg-gray-100 text-gray-600 ring-gray-500/20',
};

const statusLabels: Record<VerifyStatus, string> = {
  VALID: 'Valid',
  REVOKED: 'Revoked',
  EXPIRED: 'Expired',
  NOT_FOUND: 'Not Found',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ring-1 ring-inset ${statusStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'gray' | 'indigo' | 'green' | 'red' | 'yellow';
  className?: string;
}

const badgeVariants = {
  gray: 'bg-gray-100 text-gray-600',
  indigo: 'bg-indigo-100 text-indigo-700',
  green: 'bg-green-100 text-green-700',
  red: 'bg-red-100 text-red-700',
  yellow: 'bg-yellow-100 text-yellow-700',
};

export function Badge({ children, variant = 'gray', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeVariants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
