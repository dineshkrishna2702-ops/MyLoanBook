import type { OutstandingBalanceRow } from '../../types/database';
import { formatDateDDMMMYYYY, formatINR } from '../../utils/formatters';
import { SourceBadge } from '../ui/StatusBadge';

export function OutstandingCard({
  outstanding,
  onUpdateClick,
}: {
  outstanding: OutstandingBalanceRow | null;
  onUpdateClick: () => void;
}) {
  return (
    <section className="rounded-[12px] border border-[#C4C6CF] bg-white p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-[16px] font-semibold text-[#0B1C30]">
            Outstanding amount
          </h2>
          <p className="mt-0.5 text-[12px] text-[#43474E]">
            Shown only when a value and source are recorded
          </p>
        </div>
        <button
          type="button"
          onClick={onUpdateClick}
          className="text-[12.5px] font-semibold text-[#022448] hover:text-[#1769D2] cursor-pointer"
        >
          {outstanding ? 'Update' : 'Record'}
        </button>
      </div>

      {outstanding ? (
        <div className="mt-4 space-y-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-2xl font-bold tabular-nums text-[#0F172A]">
              {formatINR(outstanding.outstanding_amount)}
            </span>
            <SourceBadge source={outstanding.information_source} />
          </div>
          <p className="text-xs leading-relaxed text-[#64748B]">
            Recorded on {formatDateDDMMMYYYY(outstanding.recorded_date)} ·{' '}
            {outstanding.information_source === 'lender_statement'
              ? 'Based on a lender document or statement.'
              : 'User-entered personal record (not lender-verified).'}
          </p>
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3.5">
          <p className="text-sm font-semibold text-[#475569]">
            Outstanding: Unavailable
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Only record an outstanding balance when you have a reliable figure
            from a statement or personal note. It is never auto-calculated.
          </p>
        </div>
      )}
    </section>
  );
}
