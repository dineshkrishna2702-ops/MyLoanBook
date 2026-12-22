import { InputField } from '../ui/InputField';
import type { LoanFormInput } from '../../types/domain';
import type { ValidationErrors } from '../../utils/validators';

interface LoanFormProps {
  values: LoanFormInput;
  errors: ValidationErrors<LoanFormInput>;
  onChange: (field: keyof LoanFormInput, value: string) => void;
}

export function LoanForm({ values, errors, onChange }: LoanFormProps) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
      <InputField
        label="Lender name"
        requiredMark
        type="text"
        placeholder="e.g. Shriram Finance"
        helperText="For your personal reference only."
        value={values.lender_name}
        error={errors.lender_name}
        onChange={(e) => onChange('lender_name', e.target.value)}
      />

      <InputField
        label="Loan type or label"
        optionalMark
        type="text"
        placeholder="e.g. Personal Loan, Bike Loan"
        helperText="Helps tell multiple loans apart."
        value={values.loan_type}
        error={errors.loan_type}
        onChange={(e) => onChange('loan_type', e.target.value)}
      />

      <InputField
        label="Original loan amount"
        requiredMark
        prefixText="₹"
        type="text"
        inputMode="decimal"
        placeholder="200000"
        value={values.original_amount}
        error={errors.original_amount}
        onChange={(e) => onChange('original_amount', e.target.value)}
      />

      <InputField
        label="Monthly EMI amount"
        requiredMark
        prefixText="₹"
        type="text"
        inputMode="decimal"
        placeholder="5000"
        value={values.monthly_emi}
        error={errors.monthly_emi}
        onChange={(e) => onChange('monthly_emi', e.target.value)}
      />

      <InputField
        label="Interest rate (% p.a.)"
        optionalMark
        type="number"
        step="0.01"
        min="0"
        max="100"
        placeholder="e.g. 12"
        helperText="Leave blank if unknown."
        value={values.interest_rate}
        error={errors.interest_rate}
        onChange={(e) => onChange('interest_rate', e.target.value)}
      />

      <InputField
        label="Loan tenure (months)"
        requiredMark
        type="number"
        step="1"
        min="1"
        max="600"
        placeholder="e.g. 24"
        helperText="Total scheduled monthly instalments."
        value={values.tenure_months}
        error={errors.tenure_months}
        onChange={(e) => onChange('tenure_months', e.target.value)}
      />

      <InputField
        label="Loan start date"
        requiredMark
        type="date"
        value={values.start_date}
        error={errors.start_date}
        onChange={(e) => onChange('start_date', e.target.value)}
      />

      <InputField
        label="Expected end date"
        optionalMark
        type="date"
        helperText="Leave blank if unknown."
        value={values.expected_end_date}
        error={errors.expected_end_date}
        onChange={(e) => onChange('expected_end_date', e.target.value)}
      />
    </div>
  );
}
