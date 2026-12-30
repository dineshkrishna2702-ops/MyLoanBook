import { Info } from 'lucide-react';
import type { RepaymentProgressSummary } from '../../types/domain';
import { NeutralPill } from '../ui/StatusBadge';

export function RepaymentProgressCard({
  progress,
}: {
  progress: RepaymentProgressSummary;
}) {
  return (
    <section className="rounded-[12px] border border-[#C4C6CF] bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-heading text-[16px] font-semibold text-[#0B1C30]">
            Repayment progress
          </h2>
          <p className="mt-0.5 text-[12px] text-[#43474E]">
            Based on full instalments recorded
          </p>
        </div>
        <NeutralPill>Personal record</NeutralPill>
      </div>

      <div className="mt-4 grid grid-cols-3 divide-x divide-[#C4C6CF] rounded-[12px] border border-[#C4C6CF] bg-[#EFF4FF] py-3.5 text-center">
        <div className="px-2">
          <p className="text-xs font-medium text-[#64748B]">Total</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-[#0F172A]">
            {progress.totalScheduled}
          </p>
        </div>
        <div className="px-2">
          <p className="text-xs font-medium text-[#64748B]">Recorded</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-[#0F172A]">
            {progress.fullInstalmentsRecorded}
          </p>
        </div>
        <div className="px-2">
          <p className="text-xs font-medium text-[#64748B]">Remaining</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-[#0F172A]">
            {progress.remainingInstalments}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-[#475569]">
          <span>
            {progress.fullInstalmentsRecorded} / {progress.totalScheduled}{' '}
            instalments
          </span>
          <span className="font-semibold tabular-nums text-[#0F172A]">
            {progress.progressPercentage}%
          </span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
          <div
            className="h-full rounded-full bg-[#072448] transition-all duration-300"
            style={{ width: `${progress.progressPercentage}%` }}
          />
        </div>
      </div>

      {(progress.partialPaymentsCount > 0 ||
        progress.additionalPaymentsCount > 0) && (
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#475569]">
          {progress.partialPaymentsCount > 0 && (
            <span className="rounded-md bg-[#F1F5F9] px-2.5 py-1">
              {progress.partialPaymentsCount} partial{' '}
              {progress.partialPaymentsCount === 1 ? 'payment' : 'payments'}
            </span>
          )}
          {progress.additionalPaymentsCount > 0 && (
            <span className="rounded-md bg-[#F1F5F9] px-2.5 py-1">
              {progress.additionalPaymentsCount} additional{' '}
              {progress.additionalPaymentsCount === 1 ? 'payment' : 'payments'}
            </span>
          )}
        </div>
      )}

      <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#64748B]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64748B]" />
        <p>
          Progress reflects your personal repayment records, not lender
          confirmation. Partial and additional payments are tracked separately.
        </p>
      </div>
    </section>
  );
}
