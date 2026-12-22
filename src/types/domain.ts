import type {
  InformationSource,
  LoanRow,
  OutstandingBalanceRow,
  PaymentStatus,
  RepaymentClassification,
  RepaymentRow,
} from './database';

export interface RepaymentProgressSummary {
  totalScheduled: number;
  fullInstalmentsRecorded: number;
  remainingInstalments: number;
  progressPercentage: number;
  partialPaymentsCount: number;
  additionalPaymentsCount: number;
}

export interface LoanWithSummary extends LoanRow {
  repayments: RepaymentRow[];
  outstandingBalance: OutstandingBalanceRow | null;
  progress: RepaymentProgressSummary;
  hasMissingOptionalDetails: boolean;
}

export interface LoanFormInput {
  lender_name: string;
  loan_type: string;
  original_amount: string;
  monthly_emi: string;
  interest_rate: string;
  tenure_months: string;
  start_date: string;
  expected_end_date: string;
}

export interface LoanPayload {
  lender_name: string;
  loan_type: string | null;
  original_amount: number;
  monthly_emi: number;
  interest_rate: number | null;
  tenure_months: number;
  start_date: string;
  expected_end_date: string | null;
}

export interface RepaymentFormInput {
  payment_date: string;
  amount: string;
  classification: RepaymentClassification;
  information_source: InformationSource;
  payment_status: PaymentStatus;
  notes: string;
}

export interface RepaymentPayload {
  loan_id: string;
  payment_date: string;
  amount: number;
  classification: RepaymentClassification;
  information_source: InformationSource;
  payment_status: PaymentStatus;
  notes: string | null;
}

export interface OutstandingFormInput {
  outstanding_amount: string;
  information_source: InformationSource;
  recorded_date: string;
}

export interface OutstandingPayload {
  loan_id: string;
  outstanding_amount: number;
  information_source: InformationSource;
  recorded_date: string;
}
