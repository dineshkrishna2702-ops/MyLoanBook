import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import type { LoanWithSummary } from '../../types/domain';
import { formatINR, formatSourceLabel } from '../../utils/formatters';
import { LoanStatusBadge } from '../ui/StatusBadge';

export function LoanCard({ loan }: { loan: LoanWithSummary }) {
  const { progress, outstandingBalance } = loan;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xs transition-colors hover:border-[#CBD5E1]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold text-[#0F172A]">
              {loan.lender_name}
            </h3>
            <p className="mt-0.5 text-sm text-[#475569]">
              {loan.loan_type ? `${loan.loan_type} · ` : ''}User-entered
            </p>
          </div>
          <LoanStatusBadge status={loan.status} />
        </div>

        <div className="my-4 border-t border-[#E2E8F0]" />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-medium text-[#64748B]">
              Original loan amount
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums text-[#0F172A] sm:text-2xl">
              {formatINR(loan.original_amount)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#64748B]">Monthly EMI</p>
            <p className="mt-1 text-xl font-bold tabular-nums text-[#0F172A] sm:text-2xl">
              {formatINR(loan.monthly_emi)}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#475569]">
              Recorded progress:{' '}
              <strong className="font-semibold text-[#0F172A] tabular-nums">
                {progress.fullInstalmentsRecorded} / {progress.totalScheduled}{' '}
                instalments
              </strong>
            </span>
            <span className="text-[#64748B] tabular-nums">
              {progress.remainingInstalments} remaining
            </span>
          </div>

          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
            <div
              className="h-full rounded-full bg-[#072448] transition-all duration-300"
              style={{ width: `${progress.progressPercentage}%` }}
            />
          </div>

          <p className="mt-1.5 text-xs text-[#64748B]">
            Personal record only · Not lender-confirmed
          </p>
        </div>

        {loan.hasMissingOptionalDetails && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#475569]">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
            <span>
              Some optional details or outstanding balance are not provided.
            </span>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
        <div className="text-xs text-[#475569]">
          {outstandingBalance ? (
            <span>
              Outstanding:{' '}
              <strong className="font-semibold text-[#0F172A] tabular-nums">
                {formatINR(outstandingBalance.outstanding_amount)}
              </strong>{' '}
              <span className="text-[#64748B]">
                ({formatSourceLabel(outstandingBalance.information_source)})
              </span>
            </span>
          ) : (
            <span className="text-[#64748B]">Outstanding: Unavailable</span>
          )}
        </div>

        <Link
          to={`/loans/${loan.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#072448] hover:text-[#1668DC] transition-colors"
        >
          <span>Open loan details</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
