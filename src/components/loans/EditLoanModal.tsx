import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import type { LoanRow } from '../../types/database';
import type { LoanFormInput } from '../../types/domain';
import { validateLoanForm, type ValidationErrors } from '../../utils/validators';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { LoanForm } from './LoanForm';

interface EditLoanModalProps {
  open: boolean;
  onClose: () => void;
  loan: LoanRow;
  onSave: (payload: ReturnType<typeof validateLoanForm>['payload'] & {}) => Promise<void>;
}

function toFormInput(loan: LoanRow): LoanFormInput {
  return {
    lender_name: loan.lender_name,
    loan_type: loan.loan_type ?? '',
    original_amount: String(loan.original_amount),
    monthly_emi: String(loan.monthly_emi),
    interest_rate: loan.interest_rate !== null ? String(loan.interest_rate) : '',
    tenure_months: String(loan.tenure_months),
    start_date: loan.start_date,
    expected_end_date: loan.expected_end_date ?? '',
  };
}

export function EditLoanModal({
  open,
  onClose,
  loan,
  onSave,
}: EditLoanModalProps) {
  const [values, setValues] = useState<LoanFormInput>(() => toFormInput(loan));
  const [errors, setErrors] = useState<ValidationErrors<LoanFormInput>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setValues(toFormInput(loan));
      setErrors({});
      setSubmitError(null);
    }
  }, [open, loan]);

  const handleChange = (field: keyof LoanFormInput, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    const { errors: nextErrors, payload } = validateLoanForm(values);
    if (!payload) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSave(payload);
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save loan changes.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit loan details"
      subtitle="Update your personal loan terms. Changes apply only to your manual record."
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        {submitError && (
          <div className="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <LoanForm values={values} errors={errors} onChange={handleChange} />

        <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={submitting}>
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
