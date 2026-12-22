import type { ReactNode } from 'react';
import { FileCheck2, FilePenLine } from 'lucide-react';
import type { InformationSource, LoanStatus, PaymentStatus } from '../../types/database';
import { formatSourceAndStatus, formatSourceLabel } from '../../utils/formatters';

export function LoanStatusBadge({ status }: { status: LoanStatus }) {
  if (status === 'active') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
        Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#64748B]" />
      Archived
    </span>
  );
}

export function SourceBadge({
  source,
  status,
  compact = false,
}: {
  source: InformationSource;
  status?: PaymentStatus;
  compact?: boolean;
}) {
  const isLender = source === 'lender_statement';
  const label = status
    ? formatSourceAndStatus(source, status)
    : formatSourceLabel(source);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
      } ${
        isLender
          ? 'bg-[#CCFBF1] text-[#0F766E]'
          : 'bg-[#EFF6FF] text-[#1E40AF]'
      }`}
    >
      {isLender ? (
        <FileCheck2 className="h-3 w-3 shrink-0" />
      ) : (
        <FilePenLine className="h-3 w-3 shrink-0" />
      )}
      <span>{label}</span>
    </span>
  );
}

export function NeutralPill({
  children,
  icon,
}: {
  children: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
      {icon}
      {children}
    </span>
  );
}
