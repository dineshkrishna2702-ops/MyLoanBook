import type { LoanRow, RepaymentRow } from '../types/database';
import type { LoanWithSummary, RepaymentProgressSummary } from '../types/domain';

/**
 * Calculates repayment progress dynamically from recorded entries.
 * Only `full_instalment` entries count toward scheduled instalment completion.
 * Partial and additional payments are tracked separately.
 */
export function calculateRepaymentProgress(
  tenureMonths: number,
  repayments: RepaymentRow[]
): RepaymentProgressSummary {
  let fullInstalmentsRecorded = 0;
  let partialPaymentsCount = 0;
  let additionalPaymentsCount = 0;

  for (const r of repayments) {
    if (r.classification === 'full_instalment') {
      fullInstalmentsRecorded += 1;
    } else if (r.classification === 'partial_payment') {
      partialPaymentsCount += 1;
    } else if (r.classification === 'additional_payment') {
      additionalPaymentsCount += 1;
    }
  }

  const totalScheduled = Math.max(1, tenureMonths);
  const remainingInstalments = Math.max(0, totalScheduled - fullInstalmentsRecorded);
  const progressPercentage = Math.min(
    100,
    Math.round((fullInstalmentsRecorded / totalScheduled) * 100)
  );

  return {
    totalScheduled,
    fullInstalmentsRecorded,
    remainingInstalments,
    progressPercentage,
    partialPaymentsCount,
    additionalPaymentsCount,
  };
}

export function buildLoanSummary(
  loan: LoanRow,
  repayments: RepaymentRow[],
  outstandingBalance: LoanWithSummary['outstandingBalance']
): LoanWithSummary {
  const progress = calculateRepaymentProgress(loan.tenure_months, repayments);
  const hasMissingOptionalDetails =
    !loan.loan_type ||
    loan.interest_rate === null ||
    !loan.expected_end_date ||
    outstandingBalance === null;

  return {
    ...loan,
    repayments,
    outstandingBalance,
    progress,
    hasMissingOptionalDetails,
  };
}
