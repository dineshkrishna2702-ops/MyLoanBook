import { getSupabaseClient } from '../lib/supabase';
import type {
  LoanRow,
  LoanStatus,
  OutstandingBalanceRow,
  RepaymentRow,
} from '../types/database';
import type { LoanPayload, LoanWithSummary } from '../types/domain';
import { buildLoanSummary } from '../utils/progress';

function normalizeLoanRow(row: Record<string, unknown>): LoanRow {
  return {
    ...(row as unknown as LoanRow),
    original_amount: Number(row.original_amount),
    monthly_emi: Number(row.monthly_emi),
    interest_rate:
      row.interest_rate === null || row.interest_rate === undefined
        ? null
        : Number(row.interest_rate),
    tenure_months: Number(row.tenure_months),
  };
}

function normalizeRepaymentRow(row: Record<string, unknown>): RepaymentRow {
  return {
    ...(row as unknown as RepaymentRow),
    amount: Number(row.amount),
  };
}

function normalizeOutstandingRow(
  row: Record<string, unknown>
): OutstandingBalanceRow {
  return {
    ...(row as unknown as OutstandingBalanceRow),
    outstanding_amount: Number(row.outstanding_amount),
  };
}

export async function fetchLoansWithSummary(
  userId: string,
  status?: LoanStatus
): Promise<LoanWithSummary[]> {
  const supabase = getSupabaseClient();

  let loansQuery = supabase
    .from('loans')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (status) {
    loansQuery = loansQuery.eq('status', status);
  }

  const { data: loanData, error: loansError } = await loansQuery;
  if (loansError) {
    throw new Error(`Unable to load loans: ${loansError.message}`);
  }

  const loans = (loanData ?? []).map((row) =>
    normalizeLoanRow(row as Record<string, unknown>)
  );

  if (loans.length === 0) {
    return [];
  }

  const loanIds = loans.map((l) => l.id);

  const [repaymentsRes, outstandingRes] = await Promise.all([
    supabase
      .from('repayments')
      .select('*')
      .eq('user_id', userId)
      .in('loan_id', loanIds)
      .order('payment_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('outstanding_balances')
      .select('*')
      .eq('user_id', userId)
      .in('loan_id', loanIds),
  ]);

  if (repaymentsRes.error) {
    throw new Error(
      `Unable to load repayment records: ${repaymentsRes.error.message}`
    );
  }

  if (outstandingRes.error) {
    throw new Error(
      `Unable to load outstanding balances: ${outstandingRes.error.message}`
    );
  }

  const repaymentsByLoan = new Map<string, RepaymentRow[]>();
  for (const row of repaymentsRes.data ?? []) {
    const normalized = normalizeRepaymentRow(row as Record<string, unknown>);
    const list = repaymentsByLoan.get(normalized.loan_id) ?? [];
    list.push(normalized);
    repaymentsByLoan.set(normalized.loan_id, list);
  }

  const outstandingByLoan = new Map<string, OutstandingBalanceRow>();
  for (const row of outstandingRes.data ?? []) {
    const normalized = normalizeOutstandingRow(row as Record<string, unknown>);
    outstandingByLoan.set(normalized.loan_id, normalized);
  }

  return loans.map((loan) =>
    buildLoanSummary(
      loan,
      repaymentsByLoan.get(loan.id) ?? [],
      outstandingByLoan.get(loan.id) ?? null
    )
  );
}

export async function fetchLoanDetails(
  userId: string,
  loanId: string
): Promise<LoanWithSummary | null> {
  const supabase = getSupabaseClient();

  const { data: loanData, error: loanError } = await supabase
    .from('loans')
    .select('*')
    .eq('id', loanId)
    .eq('user_id', userId)
    .maybeSingle();

  if (loanError) {
    throw new Error(`Unable to load loan details: ${loanError.message}`);
  }

  if (!loanData) {
    return null;
  }

  const loan = normalizeLoanRow(loanData as Record<string, unknown>);

  const [repaymentsRes, outstandingRes] = await Promise.all([
    supabase
      .from('repayments')
      .select('*')
      .eq('loan_id', loanId)
      .eq('user_id', userId)
      .order('payment_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('outstanding_balances')
      .select('*')
      .eq('loan_id', loanId)
      .eq('user_id', userId)
      .maybeSingle(),
  ]);

  if (repaymentsRes.error) {
    throw new Error(
      `Unable to load repayment history: ${repaymentsRes.error.message}`
    );
  }

  if (outstandingRes.error) {
    throw new Error(
      `Unable to load outstanding balance: ${outstandingRes.error.message}`
    );
  }

  const repayments = (repaymentsRes.data ?? []).map((row) =>
    normalizeRepaymentRow(row as Record<string, unknown>)
  );

  const outstanding = outstandingRes.data
    ? normalizeOutstandingRow(outstandingRes.data as Record<string, unknown>)
    : null;

  return buildLoanSummary(loan, repayments, outstanding);
}

export async function createLoan(
  userId: string,
  payload: LoanPayload
): Promise<LoanRow> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from('loans')
    .insert({
      user_id: userId,
      lender_name: payload.lender_name,
      loan_type: payload.loan_type,
      original_amount: payload.original_amount,
      monthly_emi: payload.monthly_emi,
      interest_rate: payload.interest_rate,
      tenure_months: payload.tenure_months,
      start_date: payload.start_date,
      expected_end_date: payload.expected_end_date,
      status: 'active',
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Could not save loan: ${error.message}`);
  }

  return normalizeLoanRow(data as Record<string, unknown>);
}

export async function updateLoan(
  userId: string,
  loanId: string,
  payload: LoanPayload
): Promise<LoanRow> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from('loans')
    .update({
      lender_name: payload.lender_name,
      loan_type: payload.loan_type,
      original_amount: payload.original_amount,
      monthly_emi: payload.monthly_emi,
      interest_rate: payload.interest_rate,
      tenure_months: payload.tenure_months,
      start_date: payload.start_date,
      expected_end_date: payload.expected_end_date,
    })
    .eq('id', loanId)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    throw new Error(`Could not update loan: ${error.message}`);
  }

  return normalizeLoanRow(data as Record<string, unknown>);
}

export async function setLoanStatus(
  userId: string,
  loanId: string,
  status: LoanStatus
): Promise<LoanRow> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from('loans')
    .update({ status })
    .eq('id', loanId)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    throw new Error(
      `Could not ${status === 'archived' ? 'archive' : 'restore'} loan: ${error.message}`
    );
  }

  return normalizeLoanRow(data as Record<string, unknown>);
}

export async function deleteLoanPermanently(
  userId: string,
  loanId: string
): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await supabase
    .from('loans')
    .delete()
    .eq('id', loanId)
    .eq('user_id', userId);

  if (error) {
    throw new Error(`Could not remove loan: ${error.message}`);
  }
}
