import { getSupabaseClient } from '../lib/supabase';
import type { OutstandingBalanceRow } from '../types/database';
import type { OutstandingPayload } from '../types/domain';

function normalizeOutstandingRow(
  row: Record<string, unknown>
): OutstandingBalanceRow {
  return {
    ...(row as unknown as OutstandingBalanceRow),
    outstanding_amount: Number(row.outstanding_amount),
  };
}

export async function upsertOutstandingBalance(
  userId: string,
  payload: OutstandingPayload
): Promise<OutstandingBalanceRow> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from('outstanding_balances')
    .upsert(
      {
        user_id: userId,
        loan_id: payload.loan_id,
        outstanding_amount: payload.outstanding_amount,
        information_source: payload.information_source,
        recorded_date: payload.recorded_date,
      },
      { onConflict: 'loan_id' }
    )
    .select()
    .single();

  if (error) {
    throw new Error(`Could not save outstanding amount: ${error.message}`);
  }

  return normalizeOutstandingRow(data as Record<string, unknown>);
}

export async function clearOutstandingBalance(
  userId: string,
  loanId: string
): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await supabase
    .from('outstanding_balances')
    .delete()
    .eq('loan_id', loanId)
    .eq('user_id', userId);

  if (error) {
    throw new Error(`Could not clear outstanding amount: ${error.message}`);
  }
}
