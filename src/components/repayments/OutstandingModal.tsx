import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import type {
  InformationSource,
  OutstandingBalanceRow,
} from '../../types/database';
import type { OutstandingFormInput, OutstandingPayload } from '../../types/domain';
import { getTodayISO } from '../../utils/formatters';
import {
  validateOutstandingForm,
  type ValidationErrors,
} from '../../utils/validators';
import { Button } from '../ui/Button';
import { InputField } from '../ui/InputField';
import { Modal } from '../ui/Modal';

interface OutstandingModalProps {
  open: boolean;
  onClose: () => void;
  loanId: string;
  currentOutstanding: OutstandingBalanceRow | null;
  onSave: (payload: OutstandingPayload) => Promise<void>;
  onClear: () => Promise<void>;
}

function buildInitial(
  current: OutstandingBalanceRow | null
): OutstandingFormInput {
  if (current) {
    return {
      outstanding_amount: String(current.outstanding_amount),
      information_source: current.information_source,
      recorded_date: current.recorded_date,
    };
  }
  return {
    outstanding_amount: '',
    information_source: 'lender_statement',
    recorded_date: getTodayISO(),
  };
}

export function OutstandingModal({
  open,
  onClose,
  loanId,
  currentOutstanding,
  onSave,
  onClear,
}: OutstandingModalProps) {
  const [values, setValues] = useState<OutstandingFormInput>(() =>
    buildInitial(currentOutstanding)
  );
  const [errors, setErrors] = useState<ValidationErrors<OutstandingFormInput>>(
    {}
  );
  const [submitting, setSubmitting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setValues(buildInitial(currentOutstanding));
      setErrors({});
      setSubmitError(null);
    }
  }, [open, currentOutstanding]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    const { errors: nextErrors, payload } = validateOutstandingForm(
      loanId,
      values
    );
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
        err instanceof Error
          ? err.message
          : 'Unable to update outstanding amount.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClear = async () => {
    setSubmitError(null);
    setClearing(true);
    try {
      await onClear();
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to clear outstanding amount.'
      );
    } finally {
      setClearing(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        currentOutstanding
          ? 'Update outstanding amount'
          : 'Record outstanding amount'
      }
      subtitle="Only enter an outstanding balance when you have a reliable figure and source."
      maxWidthClass="max-w-md"
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {submitError && (
          <div className="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <InputField
          label="Outstanding amount"
          requiredMark
          prefixText="₹"
          type="text"
          inputMode="decimal"
          placeholder="162400"
          value={values.outstanding_amount}
          error={errors.outstanding_amount}
          onChange={(e) =>
            setValues((prev) => ({
              ...prev,
              outstanding_amount: e.target.value,
            }))
          }
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="outstanding-source"
            className="text-sm font-medium text-[#0F172A]"
          >
            Source of information <span className="text-[#DC2626]">*</span>
          </label>
          <select
            id="outstanding-source"
            value={values.information_source}
            onChange={(e) =>
              setValues((prev) => ({
                ...prev,
                information_source: e.target.value as InformationSource,
              }))
            }
            className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#0F172A] focus:border-[#1668DC] focus:outline-none focus:ring-2 focus:ring-[#1668DC]/20"
          >
            <option value="lender_statement">Lender statement</option>
            <option value="user_entered">User-entered</option>
          </select>
        </div>

        <InputField
          label="Date recorded"
          requiredMark
          type="date"
          value={values.recorded_date}
          error={errors.recorded_date}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, recorded_date: e.target.value }))
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-4">
          {currentOutstanding ? (
            <Button
              variant="textDanger"
              size="sm"
              loading={clearing}
              disabled={submitting}
              onClick={() => void handleClear()}
            >
              Clear record
            </Button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2.5">
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={submitting || clearing}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              disabled={clearing}
            >
              Save balance
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
