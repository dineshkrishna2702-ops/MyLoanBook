import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  requiredMark?: boolean;
  optionalMark?: boolean;
  helperText?: string;
  error?: string;
  prefixText?: string;
  rightAdornment?: ReactNode;
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  (
    {
      id,
      label,
      requiredMark,
      optionalMark,
      helperText,
      error,
      prefixText,
      rightAdornment,
      className = '',
      ...props
    },
    ref
  ) => {
    const inputId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[#0F172A] flex items-center gap-1"
        >
          <span>{label}</span>
          {requiredMark && (
            <span className="text-[#DC2626]" aria-hidden="true">
              *
            </span>
          )}
          {optionalMark && (
            <span className="text-xs font-normal text-[#64748B]">
              (Optional)
            </span>
          )}
        </label>

        <div className="relative flex items-center">
          {prefixText && (
            <span className="pointer-events-none absolute left-3.5 text-sm font-medium text-[#64748B]">
              {prefixText}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
            }
            className={`h-10 w-full rounded-lg border bg-white text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${
              error
                ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                : 'border-[#CBD5E1] focus:border-[#1668DC] focus:ring-[#1668DC]/20'
            } ${prefixText ? 'pl-8' : 'pl-3.5'} ${
              rightAdornment ? 'pr-10' : 'pr-3.5'
            } ${className}`}
            {...props}
          />
          {rightAdornment && (
            <div className="absolute right-2.5 flex items-center">
              {rightAdornment}
            </div>
          )}
        </div>

        {error ? (
          <p id={`${inputId}-error`} className="text-xs text-[#DC2626]">
            {error}
          </p>
        ) : helperText ? (
          <p id={`${inputId}-helper`} className="text-xs text-[#64748B]">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

InputField.displayName = 'InputField';
