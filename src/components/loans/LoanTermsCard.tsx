import type { LoanRow } from '../../types/database';
import { formatDateDDMMMYYYY, formatINR } from '../../utils/formatters';
import { SourceBadge } from '../ui/StatusBadge';

export function LoanTermsCard({ loan }: { loan: LoanRow }) {
  return (
    <section className="rounded-[12px] border border-[#C4C6CF] bg-white p-6">
      <div className="border-b border-[#E2E8F0] pb-4">
        <h2 className="font-heading text-[16px] font-semibold text-[#0B1C30]">Loan terms</h2>
        <p className="mt-0.5 text-[12px] text-[#43474E]">
          Each field shows its information source
        </p>
      </div>

      <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
        <TermField
          label="Original loan amount"
          value={formatINR(loan.original_amount)}
          hasValue
        />
        <TermField
          label="Monthly EMI"
          value={formatINR(loan.monthly_emi)}
          hasValue
        />
        <TermField
          label="Interest rate"
          value={
            loan.interest_rate !== null
              ? `${loan.interest_rate}% p.a.`
              : 'Not provided'
          }
          hasValue={loan.interest_rate !== null}
        />
        <TermField
          label="Loan tenure"
          value={`${loan.tenure_months} months`}
          hasValue
        />
        <TermField
          label="Start date"
          value={formatDateDDMMMYYYY(loan.start_date)}
          hasValue
        />
        <TermField
          label="Expected end date"
          value={
            loan.expected_end_date
              ? formatDateDDMMMYYYY(loan.expected_end_date)
              : 'Not provided'
          }
          hasValue={Boolean(loan.expected_end_date)}
        />
      </dl>
    </section>
  );
}

function TermField({
  label,
  value,
  hasValue,
}: {
  label: string;
  value: string;
  hasValue: boolean;
}) {
  return (
    <div>
      <dt className="text-xs font-medium text-[#64748B]">{label}</dt>
      <dd className="mt-1.5 flex flex-wrap items-center gap-2">
        <span
          className={`text-sm font-bold tabular-nums ${
            hasValue ? 'text-[#0F172A]' : 'text-[#64748B] font-normal'
          }`}
        >
          {value}
        </span>
        {hasValue && <SourceBadge source="user_entered" compact />}
      </dd>
    </div>
  );
}
