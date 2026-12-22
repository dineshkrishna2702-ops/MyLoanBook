import { useMemo, useState } from 'react';
import { ArrowUpDown, Plus, ReceiptText } from 'lucide-react';
import type {
  RepaymentClassification,
  RepaymentRow,
} from '../../types/database';
import {
  formatClassificationLabel,
  formatDateDDMMMYYYY,
  formatINR,
} from '../../utils/formatters';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/States';
import { SourceBadge } from '../ui/StatusBadge';

interface RepaymentTableProps {
  repayments: RepaymentRow[];
  onAdd: () => void;
  onEdit: (repayment: RepaymentRow) => void;
  onRemove: (repayment: RepaymentRow) => void;
}

type SortDirection = 'desc' | 'asc';

export function RepaymentTable({
  repayments,
  onAdd,
  onEdit,
  onRemove,
}: RepaymentTableProps) {
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [filterClass, setFilterClass] = useState<
    'all' | RepaymentClassification
  >('all');

  const sortedAndFiltered = useMemo(() => {
    const filtered =
      filterClass === 'all'
        ? repayments
        : repayments.filter((r) => r.classification === filterClass);

    return [...filtered].sort((a, b) => {
      const cmp = a.payment_date.localeCompare(b.payment_date);
      if (cmp !== 0) {
        return sortDir === 'desc' ? -cmp : cmp;
      }
      const createdCmp = a.created_at.localeCompare(b.created_at);
      return sortDir === 'desc' ? -createdCmp : createdCmp;
    });
  }, [repayments, filterClass, sortDir]);

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white shadow-2xs overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">
            Repayment history
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Sorted by payment date (
            {sortDir === 'desc' ? 'newest first' : 'oldest first'}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by payment classification"
            value={filterClass}
            onChange={(e) =>
              setFilterClass(
                e.target.value as 'all' | RepaymentClassification
              )
            }
            className="h-8 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#334155] focus:border-[#1668DC] focus:outline-none"
          >
            <option value="all">All types ({repayments.length})</option>
            <option value="full_instalment">Full instalment</option>
            <option value="partial_payment">Partial payment</option>
            <option value="additional_payment">Additional payment</option>
          </select>

          <Button
            variant="secondary"
            size="sm"
            icon={<ArrowUpDown className="h-3.5 w-3.5" />}
            onClick={() =>
              setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'))
            }
          >
            {sortDir === 'desc' ? 'Newest first' : 'Oldest first'}
          </Button>
        </div>
      </div>

      {repayments.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={<ReceiptText className="h-6 w-6" />}
            title="No repayments recorded yet"
            description="Record a full monthly EMI instalment, partial payment, or additional payment to start building your ledger."
            action={
              <Button
                variant="primary"
                size="sm"
                icon={<Plus className="h-4 w-4" />}
                onClick={onAdd}
              >
                Record first repayment
              </Button>
            }
          />
        </div>
      ) : sortedAndFiltered.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-[#64748B]">
          No repayments match the selected classification filter.
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                  <th className="px-6 py-3">Payment date</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Classification</th>
                  <th className="px-4 py-3">Source &amp; status</th>
                  <th className="px-4 py-3">Note</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {sortedAndFiltered.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-[#F8FAFC]/70 transition-colors"
                  >
                    <td className="whitespace-nowrap px-6 py-3.5 text-sm text-[#0F172A] tabular-nums">
                      {formatDateDDMMMYYYY(row.payment_date)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatINR(row.amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-sm text-[#334155]">
                      {formatClassificationLabel(row.classification)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <SourceBadge
                        source={row.information_source}
                        status={row.payment_status}
                      />
                    </td>
                    <td className="max-w-xs truncate px-4 py-3.5 text-xs text-[#475569]">
                      {row.notes || '—'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-right">
                      <div className="inline-flex items-center gap-3 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => onEdit(row)}
                          className="text-[#072448] hover:text-[#1668DC] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemove(row)}
                          className="text-[#DC2626] hover:text-[#B91C1C] cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="divide-y divide-[#E2E8F0] md:hidden">
            {sortedAndFiltered.map((row) => (
              <div key={row.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatINR(row.amount)}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {formatDateDDMMMYYYY(row.payment_date)} ·{' '}
                      {formatClassificationLabel(row.classification)}
                    </p>
                  </div>
                  <SourceBadge
                    source={row.information_source}
                    status={row.payment_status}
                    compact
                  />
                </div>

                {row.notes && (
                  <p className="text-xs text-[#475569]">{row.notes}</p>
                )}

                <div className="flex items-center justify-end gap-4 pt-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => onEdit(row)}
                    className="text-[#072448] hover:text-[#1668DC] cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(row)}
                    className="text-[#DC2626] hover:text-[#B91C1C] cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
