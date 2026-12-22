export type LoanStatus = 'active' | 'archived';

export type RepaymentClassification =
  | 'full_instalment'
  | 'partial_payment'
  | 'additional_payment';

export type InformationSource = 'user_entered' | 'lender_statement';

export type PaymentStatus = 'recorded' | 'confirmed';

export interface ProfileRow {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface LoanRow {
  id: string;
  user_id: string;
  lender_name: string;
  loan_type: string | null;
  original_amount: number;
  monthly_emi: number;
  interest_rate: number | null;
  tenure_months: number;
  start_date: string;
  expected_end_date: string | null;
  status: LoanStatus;
  created_at: string;
  updated_at: string;
}

export interface RepaymentRow {
  id: string;
  loan_id: string;
  user_id: string;
  payment_date: string;
  amount: number;
  classification: RepaymentClassification;
  information_source: InformationSource;
  payment_status: PaymentStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OutstandingBalanceRow {
  id: string;
  loan_id: string;
  user_id: string;
  outstanding_amount: number;
  information_source: InformationSource;
  recorded_date: string;
  created_at: string;
  updated_at: string;
}
