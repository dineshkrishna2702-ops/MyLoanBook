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
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">
            Outstanding amount
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Shown only when a value and source are recorded
          </p>
        </div>
        <button
          type="button"
          onClick={onUpdateClick}
          className="text-xs font-semibold text-[#072448] hover:text-[#1668DC] cursor-pointer"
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
