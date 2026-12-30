import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { OverdueLoanItem } from '../../utils/overdue';
import { formatDateDDMMMYYYY, formatINR } from '../../utils/formatters';

interface OverdueModalProps {
  open: boolean;
  items: OverdueLoanItem[];
  onClose: () => void;
  onPayLastMonthEmi: (item: OverdueLoanItem) => void;
}

export function OverdueModal({
  open,
  items,
  onClose,
  onPayLastMonthEmi,
}: OverdueModalProps) {
  if (!open) return null;

  // Clean empty state when there are no overdue payments
  if (items.length === 0) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#000F21]/60 p-4 backdrop-blur-[2px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="overdue-modal-empty-title"
      >
        <div className="w-full max-w-[460px] rounded-[16px] border border-[#C4C6CF] bg-white p-6 space-y-5 shadow-xl text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#C5FFCA] text-[#006D30]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h2
              id="overdue-modal-empty-title"
              className="font-heading text-[20px] font-semibold text-[#0B1C30]"
            >
              No overdue payments
            </h2>
            <p className="text-[13.5px] leading-relaxed text-[#43474E]">
              All scheduled EMI payments across your active loans are up to date
              based on your recorded repayment history.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[42px] rounded-[8px] bg-[#022448] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#093768] transition-colors cursor-pointer"
          >
            Back to Loan Overview
          </button>
        </div>
      </div>
    );
  }

  const isMultiple = items.length > 1;
  const primary = items[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000F21]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="overdue-modal-title"
    >
      <div className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto rounded-[16px] border border-[#C4C6CF] bg-white p-6 space-y-4 shadow-xl">
        {/* Header: Alert Icon + Title + Over Due Badge */}
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#B91C1C] shrink-0" />
              <h2
                id="overdue-modal-title"
                className="font-heading text-[20px] font-semibold leading-7 tracking-[-0.1px] text-[#0B1C30]"
              >
                Needs your Attention
              </h2>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFDAD6] px-2.5 py-1 text-[12px] font-medium leading-4 tracking-[0.2px] text-[#93000B] shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B91C1C]" />
              Over Due
            </span>
          </div>

          <div className="pl-7 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-[#C4C6CF] bg-[#EFF4FF] px-2.5 py-0.5 text-[12px] font-medium text-[#43474E]">
              {items.length} {items.length === 1 ? 'loan' : 'loans'} unrecorded
            </span>
            <span className="text-[12.5px] text-[#43474E]">
              Personal record · Not lender-confirmed
            </span>
          </div>
        </div>

        {/* Loan & Crossed EMI Details */}
        <div className="divide-y divide-[#C4C6CF] border-t border-b border-[#C4C6CF]">
          {items.map((item) => (
            <div key={item.loan.id} className="py-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[12px] font-medium tracking-[0.2px] text-[#43474E]">
                    Lender Name
                  </p>
                  <p className="font-heading text-[18px] font-semibold leading-6 text-[#0B1C30]">
                    {item.loan.lender_name}
                  </p>
                  {item.loan.loan_type && (
                    <p className="text-[12.5px] text-[#43474E]">
                      {item.loan.loan_type} · Monthly EMI{' '}
                      <span className="font-semibold text-[#0B1C30] tabular-nums">
                        {formatINR(item.loan.monthly_emi)}
                      </span>
                    </p>
                  )}
                </div>
                <span className="text-[12px] font-medium text-[#64748B] tabular-nums shrink-0">
                  Outstanding:{' '}
                  <strong className="text-[#0B1C30]">
                    {item.loan.outstandingBalance
                      ? formatINR(item.loan.outstandingBalance.outstanding_amount)
                      : 'Unavailable'}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-[8px] border border-[#C4C6CF] bg-[#EFF4FF] p-3">
                <div>
                  <p className="text-[12px] font-medium tracking-[0.2px] text-[#43474E]">
                    Last EMI date
                  </p>
                  <p className="mt-0.5 text-[14px] font-semibold text-[#0B1C30]">
                    {formatDateDDMMMYYYY(item.lastDueDate)}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] font-medium tracking-[0.2px] text-[#43474E]">
                    EMI status
                  </p>
                  <p className="mt-0.5 text-[14px] font-semibold text-[#B91C1C]">
                    Unrecorded · Due crossed
                  </p>
                </div>
              </div>

              {isMultiple && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <Link
                    to={`/loans/${item.loan.id}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#022448] hover:text-[#1769D2]"
                  >
                    <span>Open for more details</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => onPayLastMonthEmi(item)}
                    className="inline-flex h-9 items-center rounded-[8px] bg-[#022448] px-4 text-[13px] font-semibold text-white hover:bg-[#093768] transition-colors cursor-pointer"
                  >
                    Pay last month EMI
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer — Two CTA Buttons */}
        <div className="flex flex-col-reverse sm:flex-row gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[42px] rounded-[8px] border border-[#C4C6CF] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#0B1C30] hover:bg-[#F8F9FF] transition-colors cursor-pointer"
          >
            {isMultiple ? 'Skip for now' : 'Back to Loan Overview'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (isMultiple) {
                onClose();
              } else {
                onPayLastMonthEmi(primary);
              }
            }}
            className="flex-1 min-h-[42px] rounded-[8px] bg-[#022448] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#093768] transition-colors cursor-pointer"
          >
            {isMultiple ? 'Back to Loan Overview' : 'Pay last month EMI'}
          </button>
        </div>
      </div>
    </div>
  );
}
