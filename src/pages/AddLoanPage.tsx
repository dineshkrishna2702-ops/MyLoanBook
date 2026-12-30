import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronRight,
  FilePenLine,
  Info,
} from 'lucide-react';
import { LoanForm } from '../components/loans/LoanForm';
import { Button } from '../components/ui/Button';
import { SourceBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { AppShell } from '../layouts/AppShell';
import { createLoan } from '../services/loanService';
import type { LoanFormInput, LoanPayload } from '../types/domain';
import { formatDateDDMMMYYYY, formatINR } from '../utils/formatters';
import { validateLoanForm, type ValidationErrors } from '../utils/validators';

const INITIAL_VALUES: LoanFormInput = {
  lender_name: '',
  loan_type: '',
  original_amount: '',
  monthly_emi: '',
  interest_rate: '',
  tenure_months: '',
  start_date: '',
  expected_end_date: '',
};

export function AddLoanPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'form' | 'review'>('form');
  const [values, setValues] = useState<LoanFormInput>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ValidationErrors<LoanFormInput>>({});
  const [validatedPayload, setValidatedPayload] = useState<LoanPayload | null>(
    null
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleChange = (field: keyof LoanFormInput, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleReviewSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSaveError(null);
    const { errors: nextErrors, payload } = validateLoanForm(values);
    if (!payload) {
      setErrors(nextErrors);
      return;
    }
    setValidatedPayload(payload);
    setStep('review');
  };

  const handleConfirmSave = async () => {
    if (!user || !validatedPayload) return;
    setSaving(true);
    setSaveError(null);
    try {
      const created = await createLoan(user.id, validatedPayload);
      navigate(`/loans/${created.id}`, { replace: true });
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Unable to save this loan.'
      );
    } finally {
      setSaving(false);
    }
  };

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#CBD5E1] hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to loan overview</span>
      </Link>

      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#43474E] bg-[#102034] px-3 py-1.5 text-xs font-medium text-[#C4C6CF]">
        <FilePenLine className="h-3.5 w-3.5 text-[#ADC8F5]" />
        <span>Manual entry · User-entered</span>
      </div>
    </div>
  );

  return (
    <AppShell header={header} activeNavOverride="add">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Add an existing loan
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Enter your loan details as you know them. Optional fields can be
            left blank if you do not have them handy right now.
          </p>
        </div>

        {/* Stepper */}
        <div className="flex flex-wrap items-center gap-3 border-b border-[#E2E8F0] pb-4 text-sm">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                step === 'form'
                  ? 'bg-[#072448] text-white'
                  : 'bg-[#DCFCE7] text-[#15803D]'
              }`}
            >
              {step === 'review' ? <Check className="h-3.5 w-3.5" /> : '1'}
            </span>
            <span
              className={
                step === 'form'
                  ? 'font-semibold text-[#0F172A]'
                  : 'font-medium text-[#475569]'
              }
            >
              Enter loan details
            </span>
          </div>

          <ChevronRight className="h-4 w-4 text-[#94A3B8]" />

          <div className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                step === 'review'
                  ? 'bg-[#072448] text-white'
                  : 'bg-[#E2E8F0] text-[#64748B]'
              }`}
            >
              2
            </span>
            <span
              className={
                step === 'review'
                  ? 'font-semibold text-[#0F172A]'
                  : 'font-medium text-[#64748B]'
              }
            >
              Review &amp; save
            </span>
          </div>
        </div>

        {step === 'form' ? (
          <form
            onSubmit={handleReviewSubmit}
            className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-8"
          >
            <LoanForm values={values} errors={errors} onChange={handleChange} />

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
              <Link to="/">
                <Button variant="secondary">Cancel</Button>
              </Link>
              <Button type="submit" variant="primary" size="lg">
                Review loan details
              </Button>
            </div>
          </form>
        ) : validatedPayload ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Review loan details before saving
                </h2>
                <p className="mt-0.5 text-sm text-[#475569]">
                  Confirm your personal record details below. You can go back to
                  edit anything before saving.
                </p>
              </div>
              <SourceBadge source="user_entered" />
            </div>

            {saveError && (
              <div className="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{saveError}</span>
              </div>
            )}

            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <ReviewItem
                label="Lender name"
                value={validatedPayload.lender_name}
              />
              <ReviewItem
                label="Loan type or label"
                value={validatedPayload.loan_type ?? 'Not provided'}
                muted={!validatedPayload.loan_type}
              />
              <ReviewItem
                label="Original loan amount"
                value={formatINR(validatedPayload.original_amount)}
              />
              <ReviewItem
                label="Monthly EMI amount"
                value={formatINR(validatedPayload.monthly_emi)}
              />
              <ReviewItem
                label="Interest rate (% p.a.)"
                value={
                  validatedPayload.interest_rate !== null
                    ? `${validatedPayload.interest_rate}% p.a.`
                    : 'Not provided'
                }
                muted={validatedPayload.interest_rate === null}
              />
              <ReviewItem
                label="Loan tenure"
                value={`${validatedPayload.tenure_months} months`}
              />
              <ReviewItem
                label="Loan start date"
                value={formatDateDDMMMYYYY(validatedPayload.start_date)}
              />
              <ReviewItem
                label="Expected end date"
                value={
                  validatedPayload.expected_end_date
                    ? formatDateDDMMMYYYY(validatedPayload.expected_end_date)
                    : 'Not provided'
                }
                muted={!validatedPayload.expected_end_date}
              />
            </dl>

            <div className="flex items-start gap-2.5 rounded-lg border border-[#DCE5F2] bg-[#EFF4FA] px-4 py-3 text-xs text-[#475569]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#475569]" />
              <span>
                All loan terms are saved as your personal user-entered records.
                You can record EMI repayments and optional outstanding amounts on
                the next screen.
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
              <Button
                variant="secondary"
                onClick={() => setStep('form')}
                disabled={saving}
              >
                Edit information
              </Button>
              <Button
                variant="primary"
                size="lg"
                loading={saving}
                onClick={() => void handleConfirmSave()}
              >
                Save loan
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}

function ReviewItem({
  label,
  value,
  muted = false,
}: {
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
      <dt className="text-xs font-medium text-[#64748B]">{label}</dt>
      <dd
        className={`mt-1 text-sm font-semibold tabular-nums ${
          muted ? 'text-[#64748B] font-normal' : 'text-[#0F172A]'
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
