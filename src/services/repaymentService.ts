import { getSupabaseClient } from '../lib/supabase';
import type { RepaymentRow } from '../types/database';
import type { RepaymentPayload } from '../types/domain';

function normalizeRepaymentRow(row: Record<string, unknown>): RepaymentRow {
  return {
    ...(row as unknown as RepaymentRow),
    amount: Number(row.amount),
  };
}

export async function addRepayment(
  userId: string,
  payload: RepaymentPayload
): Promise<RepaymentRow> {
  const supabase = getSupabaseClient();

  const safeStatus =
    payload.information_source === 'user_entered'
      ? 'recorded'
      : payload.payment_status;

  const { data, error } = await supabase
    .from('repayments')
    .insert({
      user_id: userId,
      loan_id: payload.loan_id,
      payment_date: payload.payment_date,
      amount: payload.amount,
      classification: payload.classification,
      information_source: payload.information_source,
      payment_status: safeStatus,
      notes: payload.notes,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Could not record repayment: ${error.message}`);
  }

  return normalizeRepaymentRow(data as Record<string, unknown>);
}

export async function updateRepayment(
  userId: string,
  repaymentId: string,
  payload: RepaymentPayload
): Promise<RepaymentRow> {
  const supabase = getSupabaseClient();

  const safeStatus =
    payload.information_source === 'user_entered'
      ? 'recorded'
      : payload.payment_status;

  const { data, error } = await supabase
    .from('repayments')
    .update({
      payment_date: payload.payment_date,
      amount: payload.amount,
      classification: payload.classification,
      information_source: payload.information_source,
      payment_status: safeStatus,
      notes: payload.notes,
    })
    .eq('id', repaymentId)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    throw new Error(`Could not update repayment: ${error.message}`);
  }

  return normalizeRepaymentRow(data as Record<string, unknown>);
}

export async function deleteRepayment(
  userId: string,
  repaymentId: string
): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await supabase
    .from('repayments')
    .delete()
    .eq('id', repaymentId)
    .eq('user_id', userId);

  if (error) {
    throw new Error(`Could not remove repayment: ${error.message}`);
  }
}
