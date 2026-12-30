import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Info } from 'lucide-react';
import type {
  InformationSource,
  PaymentStatus,
  RepaymentClassification,
  RepaymentRow,
} from '../../types/database';
import type { RepaymentFormInput, RepaymentPayload } from '../../types/domain';
import { getTodayISO } from '../../utils/formatters';
import {
  validateRepaymentForm,
  type ValidationErrors,
} from '../../utils/validators';
import { Button } from '../ui/Button';
import { InputField } from '../ui/InputField';
import { Modal } from '../ui/Modal';

interface RepaymentModalProps {
  open: boolean;
  onClose: () => void;
  loanId: string;
  defaultEmiAmount: number;
  defaultPaymentDate?: string;
  defaultNotes?: string;
  editingRepayment: RepaymentRow | null;
  onSave: (payload: RepaymentPayload, repaymentId?: string) => Promise<void>;
}

function buildInitialState(
  editingRepayment: RepaymentRow | null,
  defaultEmiAmount: number,
  defaultPaymentDate?: string,
  defaultNotes?: string
): RepaymentFormInput {
  if (editingRepayment) {
    return {
      payment_date: editingRepayment.payment_date,
      amount: String(editingRepayment.amount),
      classification: editingRepayment.classification,
      information_source: editingRepayment.information_source,
      payment_status:
        editingRepayment.information_source === 'user_entered'
          ? 'recorded'
          : editingRepayment.payment_status,
      notes: editingRepayment.notes ?? '',
    };
  }
  return {
    payment_date: defaultPaymentDate ?? getTodayISO(),
    amount: String(defaultEmiAmount),
    classification: 'full_instalment',
    information_source: 'user_entered',
    payment_status: 'recorded',
    notes: defaultNotes ?? '',
  };
}

export function RepaymentModal({
  open,
  onClose,
  loanId,
  defaultEmiAmount,
  defaultPaymentDate,
  defaultNotes,
  editingRepayment,
  onSave,
}: RepaymentModalProps) {
  const [values, setValues] = useState<RepaymentFormInput>(() =>
    buildInitialState(
      editingRepayment,
      defaultEmiAmount,
      defaultPaymentDate,
      defaultNotes
    )
  );
  const [errors, setErrors] = useState<ValidationErrors<RepaymentFormInput>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setValues(
        buildInitialState(
          editingRepayment,
          defaultEmiAmount,
          defaultPaymentDate,
          defaultNotes
        )
      );
      setErrors({});
      setSubmitError(null);
    }
  }, [open, editingRepayment, defaultEmiAmount, defaultPaymentDate, defaultNotes]);

  const handleSourceChange = (source: InformationSource) => {
    setValues((prev) => ({
      ...prev,
      information_source: source,
      // User-entered entries must always be "recorded", never auto-confirmed.
      payment_status: source === 'user_entered' ? 'recorded' : 'confirmed',
    }));
    setErrors((prev) => ({ ...prev, payment_status: undefined }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    const { errors: nextErrors, payload } = validateRepaymentForm(loanId, values);
    if (!payload) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSave(payload, editingRepayment?.id);
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save repayment.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isUserEntered = values.information_source === 'user_entered';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingRepayment ? 'Edit repayment entry' : 'Record repayment'}
      subtitle="Log a full EMI instalment, partial payment, or additional payment."
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {submitError && (
          <div className="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField
            label="Payment date"
            requiredMark
            type="date"
            value={values.payment_date}
            error={errors.payment_date}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, payment_date: e.target.value }))
            }
          />

          <InputField
            label="Payment amount"
            requiredMark
            prefixText="₹"
            type="text"
            inputMode="decimal"
            placeholder="5000"
            value={values.amount}
            error={errors.amount}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, amount: e.target.value }))
            }
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="repayment-classification"
            className="text-sm font-medium text-[#0F172A]"
          >
            Payment classification <span className="text-[#DC2626]">*</span>
          </label>
          <select
            id="repayment-classification"
            value={values.classification}
            onChange={(e) =>
              setValues((prev) => ({
                ...prev,
                classification: e.target.value as RepaymentClassification,
              }))
            }
            className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:border-[#1668DC] focus:outline-none focus:ring-2 focus:ring-[#1668DC]/20"
          >
            <option value="full_instalment">
              Full instalment (counts toward EMI progress)
            </option>
            <option value="partial_payment">
              Partial payment (tracked separately)
            </option>
            <option value="additional_payment">
              Additional payment (tracked separately)
            </option>
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="repayment-source"
              className="text-sm font-medium text-[#0F172A]"
            >
              Information source <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="repayment-source"
              value={values.information_source}
              onChange={(e) =>
                handleSourceChange(e.target.value as InformationSource)
              }
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:border-[#1668DC] focus:outline-none focus:ring-2 focus:ring-[#1668DC]/20"
            >
              <option value="user_entered">User-entered</option>
              <option value="lender_statement">Lender statement</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="repayment-status"
              className="text-sm font-medium text-[#0F172A]"
            >
              Payment status <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="repayment-status"
              value={isUserEntered ? 'recorded' : values.payment_status}
              disabled={isUserEntered}
              onChange={(e) =>
                setValues((prev) => ({
                  ...prev,
                  payment_status: e.target.value as PaymentStatus,
                }))
              }
              className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] disabled:bg-[#F1F5F9] disabled:text-[#475569] focus:border-[#1668DC] focus:outline-none focus:ring-2 focus:ring-[#1668DC]/20"
            >
              <option value="recorded">Recorded</option>
              {!isUserEntered && <option value="confirmed">Confirmed</option>}
            </select>
            {errors.payment_status && (
              <p className="text-xs text-[#DC2626]">{errors.payment_status}</p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-[#DCE5F2] bg-[#EFF4FA] px-3 py-2.5 text-xs text-[#475569]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#475569]" />
          <span>
            {isUserEntered
              ? 'User-entered repayments are always saved as "Recorded" and are never automatically marked lender-confirmed.'
              : 'Lender statement entries can be marked "Confirmed" when verified against your bank or lender statement.'}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="repayment-notes"
            className="text-sm font-medium text-[#0F172A]"
          >
            Notes <span className="text-xs font-normal text-[#64748B]">(Optional)</span>
          </label>
          <textarea
            id="repayment-notes"
            rows={2}
            maxLength={500}
            placeholder="e.g. December EMI paid via UPI"
            value={values.notes}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, notes: e.target.value }))
            }
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1668DC] focus:outline-none focus:ring-2 focus:ring-[#1668DC]/20"
          />
          {errors.notes && (
            <p className="text-xs text-[#DC2626]">{errors.notes}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={submitting}>
            {editingRepayment ? 'Save changes' : 'Save repayment'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
