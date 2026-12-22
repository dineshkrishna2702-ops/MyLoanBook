import type {
  LoanFormInput,
  LoanPayload,
  OutstandingFormInput,
  OutstandingPayload,
  RepaymentFormInput,
  RepaymentPayload,
} from '../types/domain';

export type ValidationErrors<T> = Partial<Record<keyof T, string>>;

/**
 * Parses Indian or plain numeric strings (accepting optional commas, e.g. "2,00,000").
 */
export function parsePositiveAmount(raw: string): number | null {
  const cleaned = raw.replace(/[₹,\s]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return null;
  return Math.round(num * 100) / 100;
}

function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function validateLoanForm(input: LoanFormInput): {
  errors: ValidationErrors<LoanFormInput>;
  payload: LoanPayload | null;
} {
  const errors: ValidationErrors<LoanFormInput> = {};

  const lenderName = input.lender_name.trim();
  if (!lenderName) {
    errors.lender_name = 'Lender name is required.';
  } else if (lenderName.length > 100) {
    errors.lender_name = 'Lender name must be 100 characters or fewer.';
  }

  const loanType = input.loan_type.trim();
  if (loanType.length > 100) {
    errors.loan_type = 'Loan type or label must be 100 characters or fewer.';
  }

  const originalAmount = parsePositiveAmount(input.original_amount);
  if (originalAmount === null) {
    errors.original_amount = 'Enter the original loan amount.';
  } else if (originalAmount <= 0) {
    errors.original_amount = 'Original loan amount must be greater than zero.';
  }

  const monthlyEmi = parsePositiveAmount(input.monthly_emi);
  if (monthlyEmi === null) {
    errors.monthly_emi = 'Enter the monthly EMI amount.';
  } else if (monthlyEmi <= 0) {
    errors.monthly_emi = 'Monthly EMI must be greater than zero.';
  }

  let interestRate: number | null = null;
  const rawRate = input.interest_rate.trim();
  if (rawRate !== '') {
    const parsedRate = Number(rawRate);
    if (!Number.isFinite(parsedRate)) {
      errors.interest_rate = 'Enter a valid interest rate percentage.';
    } else if (parsedRate < 0 || parsedRate > 100) {
      errors.interest_rate = 'Interest rate must be between 0% and 100% p.a.';
    } else {
      interestRate = Math.round(parsedRate * 100) / 100;
    }
  }

  const rawTenure = input.tenure_months.trim();
  const tenureMonths = rawTenure === '' ? NaN : Number(rawTenure);
  if (!rawTenure) {
    errors.tenure_months = 'Enter the loan tenure in months.';
  } else if (!Number.isInteger(tenureMonths) || tenureMonths <= 0) {
    errors.tenure_months = 'Loan tenure must be a positive whole number of months.';
  } else if (tenureMonths > 600) {
    errors.tenure_months = 'Loan tenure cannot exceed 600 months.';
  }

  if (!input.start_date) {
    errors.start_date = 'Loan start date is required.';
  } else if (!isValidISODate(input.start_date)) {
    errors.start_date = 'Enter a valid loan start date.';
  }

  const expectedEndDate = input.expected_end_date.trim() || null;
  if (expectedEndDate) {
    if (!isValidISODate(expectedEndDate)) {
      errors.expected_end_date = 'Enter a valid expected end date.';
    } else if (input.start_date && expectedEndDate < input.start_date) {
      errors.expected_end_date =
        'Expected end date cannot be earlier than the loan start date.';
    }
  }

  if (Object.keys(errors).length > 0 || originalAmount === null || monthlyEmi === null) {
    return { errors, payload: null };
  }

  return {
    errors: {},
    payload: {
      lender_name: lenderName,
      loan_type: loanType || null,
      original_amount: originalAmount,
      monthly_emi: monthlyEmi,
      interest_rate: interestRate,
      tenure_months: tenureMonths,
      start_date: input.start_date,
      expected_end_date: expectedEndDate,
    },
  };
}

export function validateRepaymentForm(
  loanId: string,
  input: RepaymentFormInput
): {
  errors: ValidationErrors<RepaymentFormInput>;
  payload: RepaymentPayload | null;
} {
  const errors: ValidationErrors<RepaymentFormInput> = {};

  if (!input.payment_date) {
    errors.payment_date = 'Payment date is required.';
  } else if (!isValidISODate(input.payment_date)) {
    errors.payment_date = 'Enter a valid payment date.';
  }

  const amount = parsePositiveAmount(input.amount);
  if (amount === null) {
    errors.amount = 'Enter the payment amount.';
  } else if (amount <= 0) {
    errors.amount = 'Payment amount must be greater than zero.';
  }

  // Enforce product rule: user-entered repayments are always "recorded", never "confirmed".
  const normalizedStatus =
    input.information_source === 'user_entered'
      ? 'recorded'
      : input.payment_status;

  if (
    input.information_source === 'user_entered' &&
    input.payment_status === 'confirmed'
  ) {
    errors.payment_status =
      'User-entered repayments cannot be marked lender-confirmed without a lender statement.';
  }

  const notes = input.notes.trim();
  if (notes.length > 500) {
    errors.notes = 'Notes must be 500 characters or fewer.';
  }

  if (Object.keys(errors).length > 0 || amount === null) {
    return { errors, payload: null };
  }

  return {
    errors: {},
    payload: {
      loan_id: loanId,
      payment_date: input.payment_date,
      amount,
      classification: input.classification,
      information_source: input.information_source,
      payment_status: normalizedStatus,
      notes: notes || null,
    },
  };
}

export function validateOutstandingForm(
  loanId: string,
  input: OutstandingFormInput
): {
  errors: ValidationErrors<OutstandingFormInput>;
  payload: OutstandingPayload | null;
} {
  const errors: ValidationErrors<OutstandingFormInput> = {};

  const amount = parsePositiveAmount(input.outstanding_amount);
  if (amount === null) {
    errors.outstanding_amount = 'Enter the outstanding amount.';
  } else if (amount < 0) {
    errors.outstanding_amount = 'Outstanding amount cannot be negative.';
  }

  if (!input.recorded_date) {
    errors.recorded_date = 'Recorded date is required.';
  } else if (!isValidISODate(input.recorded_date)) {
    errors.recorded_date = 'Enter a valid recorded date.';
  }

  if (Object.keys(errors).length > 0 || amount === null) {
    return { errors, payload: null };
  }

  return {
    errors: {},
    payload: {
      loan_id: loanId,
      outstanding_amount: amount,
      information_source: input.information_source,
      recorded_date: input.recorded_date,
    },
  };
}
