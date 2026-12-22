import { describe, expect, it } from 'vitest';
import type { RepaymentRow } from '../../types/database';
import { formatDateDDMMMYYYY, formatINR } from '../formatters';
import { calculateRepaymentProgress } from '../progress';
import {
  validateLoanForm,
  validateOutstandingForm,
  validateRepaymentForm,
} from '../validators';

describe('formatINR', () => {
  it('formats numbers using Indian numbering grouping', () => {
    expect(formatINR(200000)).toBe('₹2,00,000');
    expect(formatINR(85000)).toBe('₹85,000');
    expect(formatINR(162400)).toBe('₹1,62,400');
    expect(formatINR(5000)).toBe('₹5,000');
  });
});

describe('formatDateDDMMMYYYY', () => {
  it('formats ISO date strings as DD MMM YYYY', () => {
    expect(formatDateDDMMMYYYY('2026-04-05')).toBe('05 Apr 2026');
    expect(formatDateDDMMMYYYY('2028-03-05')).toBe('05 Mar 2028');
    expect(formatDateDDMMMYYYY('2026-12-06')).toBe('06 Dec 2026');
  });
});

describe('validateLoanForm', () => {
  it('accepts required fields with optional fields left blank and Indian currency commas', () => {
    const res = validateLoanForm({
      lender_name: 'Shriram Finance',
      loan_type: '',
      original_amount: '2,00,000',
      monthly_emi: '5,000',
      interest_rate: '',
      tenure_months: '24',
      start_date: '2026-04-05',
      expected_end_date: '',
    });

    expect(res.errors).toEqual({});
    expect(res.payload).toEqual({
      lender_name: 'Shriram Finance',
      loan_type: null,
      original_amount: 200000,
      monthly_emi: 5000,
      interest_rate: null,
      tenure_months: 24,
      start_date: '2026-04-05',
      expected_end_date: null,
    });
  });

  it('rejects negative amounts and expected end date before start date', () => {
    const res = validateLoanForm({
      lender_name: '',
      loan_type: 'Personal Loan',
      original_amount: '-1000',
      monthly_emi: '0',
      interest_rate: '-2',
      tenure_months: '0',
      start_date: '2026-04-05',
      expected_end_date: '2026-03-01',
    });

    expect(res.payload).toBeNull();
    expect(res.errors.lender_name).toBeDefined();
    expect(res.errors.original_amount).toBeDefined();
    expect(res.errors.monthly_emi).toBeDefined();
    expect(res.errors.interest_rate).toBeDefined();
    expect(res.errors.tenure_months).toBeDefined();
    expect(res.errors.expected_end_date).toBeDefined();
  });
});

describe('validateRepaymentForm', () => {
  it('prevents user-entered repayments from being marked confirmed', () => {
    const res = validateRepaymentForm('loan-1', {
      payment_date: '2026-12-05',
      amount: '5000',
      classification: 'full_instalment',
      information_source: 'user_entered',
      payment_status: 'confirmed',
      notes: 'Attempted confirmed on user-entered',
    });

    expect(res.payload).toBeNull();
    expect(res.errors.payment_status).toBeDefined();
  });

  it('allows lender statement repayments to be marked confirmed', () => {
    const res = validateRepaymentForm('loan-1', {
      payment_date: '2026-11-05',
      amount: '5000',
      classification: 'full_instalment',
      information_source: 'lender_statement',
      payment_status: 'confirmed',
      notes: 'Matched against Nov statement',
    });

    expect(res.errors).toEqual({});
    expect(res.payload?.payment_status).toBe('confirmed');
  });
});

describe('calculateRepaymentProgress', () => {
  const mkRepayment = (
    id: string,
    classification: RepaymentRow['classification']
  ): RepaymentRow => ({
    id,
    loan_id: 'loan-1',
    user_id: 'user-1',
    payment_date: '2026-05-05',
    amount: 5000,
    classification,
    information_source: 'user_entered',
    payment_status: 'recorded',
    notes: null,
    created_at: '2026-05-05T00:00:00Z',
    updated_at: '2026-05-05T00:00:00Z',
  });

  it('counts only full_instalment entries toward scheduled progress', () => {
    const repayments: RepaymentRow[] = [
      ...Array.from({ length: 8 }, (_, idx) =>
        mkRepayment(`full-${idx}`, 'full_instalment')
      ),
      mkRepayment('partial-1', 'partial_payment'),
      mkRepayment('extra-1', 'additional_payment'),
    ];

    const progress = calculateRepaymentProgress(24, repayments);
    expect(progress.totalScheduled).toBe(24);
    expect(progress.fullInstalmentsRecorded).toBe(8);
    expect(progress.remainingInstalments).toBe(16);
    expect(progress.progressPercentage).toBe(33);
    expect(progress.partialPaymentsCount).toBe(1);
    expect(progress.additionalPaymentsCount).toBe(1);
  });
});

describe('validateOutstandingForm', () => {
  it('validates non-negative outstanding amount and recorded date', () => {
    const invalid = validateOutstandingForm('loan-1', {
      outstanding_amount: '-50',
      information_source: 'lender_statement',
      recorded_date: '2026-12-06',
    });
    expect(invalid.payload).toBeNull();
    expect(invalid.errors.outstanding_amount).toBeDefined();

    const valid = validateOutstandingForm('loan-1', {
      outstanding_amount: '1,62,400',
      information_source: 'lender_statement',
      recorded_date: '2026-12-06',
    });
    expect(valid.errors).toEqual({});
    expect(valid.payload?.outstanding_amount).toBe(162400);
  });
});
