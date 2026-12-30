import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Info } from 'lucide-react';
import type { LoanWithSummary } from '../../types/domain';
import { formatINR } from '../../utils/formatters';

interface LoanCardProps {
  loan: LoanWithSummary;
  isOverdue?: boolean;
  onOverdueClick?: () => void;
}

export function LoanCard({
  loan,
  isOverdue = false,
  onOverdueClick,
}: LoanCardProps) {
  const navigate = useNavigate();
  const { progress, outstandingBalance } = loan;
  const isCompleted =
    loan.status === 'archived' || progress.remainingInstalments === 0;
  const isActive = loan.status === 'active' && !isCompleted;

  return (
    <article
      onClick={() => navigate(`/loans/${loan.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(`/loans/${loan.id}`);
        }
      }}
      className="h-full flex flex-col justify-between rounded-[12px] border border-[#C4C6CF] bg-white p-3.5 transition-all hover:border-[#022448]/45 hover:shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2]"
    >
      <div className="space-y-2.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            <h3 className="truncate font-heading text-[15px] font-semibold leading-5 text-[#0B1C30]">
              {loan.lender_name}
            </h3>
            <p className="mt-0.5 truncate text-[12px] leading-4 text-[#43474E]">
              {loan.loan_type ? `${loan.loan_type} · ` : ''}User-entered
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isOverdue && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOverdueClick?.();
                }}
                title="Unrecorded EMI due date crossed — click to review"
                aria-label={`Overdue alert for ${loan.lender_name}`}
                className="rounded-full p-0.5 text-[#DC2626] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
              >
                <AlertCircle className="h-[18px] w-[18px]" />
              </button>
            )}
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                isActive
                  ? 'bg-[#C5FFCA] text-[#006D30]'
                  : 'border border-[#C4C6CF] bg-[#EFF4FF] text-[#43474E]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isActive ? 'bg-[#006D30]' : 'bg-[#64748B]'
                }`}
              />
              {isActive
                ? 'Active'
                : loan.status === 'archived'
                  ? 'Archived'
                  : 'Closed'}
            </span>
          </div>
        </div>

        <div className="border-t border-[#E2E8F0]" />

        {/* Original amount & Monthly EMI with stronger hierarchy */}
        <div className="grid grid-cols-2 gap-3 items-end">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#64748B]">
              Original loan amount
            </p>
            <p className="mt-0.5 truncate font-heading text-[22px] font-bold leading-7 tabular-nums text-[#0B1C30]">
              {formatINR(loan.original_amount)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#64748B]">
              Monthly EMI
            </p>
            <p className="mt-0.5 truncate font-heading text-[18px] font-semibold leading-7 tabular-nums text-[#0B1C30]">
              {formatINR(loan.monthly_emi)}
            </p>
          </div>
        </div>

        {/* Recorded Progress */}
        <div>
          <div className="flex items-center justify-between gap-2 text-[11.5px]">
            <span className="truncate text-[#43474E]">
              Progress:{' '}
              <strong className="font-semibold text-[#0B1C30] tabular-nums">
                {progress.fullInstalmentsRecorded} / {progress.totalScheduled}
              </strong>{' '}
              instalments
            </span>
            <span className="shrink-0 text-[#43474E] tabular-nums">
              {progress.remainingInstalments} remaining
            </span>
          </div>

          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFF4FF] border border-[#DCE5F2]">
            <div
              className="h-full rounded-full bg-[#022448] transition-all duration-300"
              style={{ width: `${progress.progressPercentage}%` }}
            />
          </div>

          <p className="mt-1 text-[11px] text-[#64748B]">
            Personal record only · Not lender-confirmed
          </p>
        </div>

        {loan.hasMissingOptionalDetails && (
          <div className="flex items-center gap-1.5 rounded-[7px] border border-[#DCE5F2] bg-[#EFF4FF] px-2.5 py-1.5 text-[11px] text-[#43474E]">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#43474E]" />
            <span className="truncate">
              Some optional details or balance not provided.
            </span>
          </div>
        )}
      </div>

      {/* Bottom row: Open Loan Details strictly left, Outstanding strictly right, same line, vertically centered */}
      <div className="mt-3 flex flex-nowrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2.5">
        <Link
          to={`/loans/${loan.id}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-[#022448] hover:text-[#1769D2] transition-colors whitespace-nowrap"
        >
          <span>Open loan details</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </Link>

        <div className="min-w-0 text-right text-[11.5px] text-[#43474E] whitespace-nowrap truncate">
          {outstandingBalance ? (
            <span>
              Outstanding:{' '}
              <strong className="font-semibold text-[#0B1C30] tabular-nums">
                {formatINR(outstandingBalance.outstanding_amount)}
              </strong>
            </span>
          ) : (
            <span className="text-[#64748B]">Outstanding: Unavailable</span>
          )}
        </div>
      </div>
    </article>
  );
}
