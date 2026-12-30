import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant =
  | 'primary'
  | 'accent'
  | 'secondary'
  | 'danger'
  | 'ghostDark'
  | 'textDanger'
  | 'textPrimary';

export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#022448] text-white hover:bg-[#093768] focus-visible:ring-[#1769D2] shadow-xs',
  accent:
    'bg-[#1769D2] text-white hover:bg-[#1256B8] focus-visible:ring-[#1769D2] shadow-xs',
  secondary:
    'bg-white text-[#0B1C30] border border-[#C4C6CF] hover:bg-[#F8F9FF] focus-visible:ring-[#1769D2]',
  danger:
    'bg-[#B91C1C] text-white hover:bg-[#93000B] focus-visible:ring-[#B91C1C] shadow-xs',
  ghostDark:
    'bg-[#102034] text-white border border-[#43474E] hover:bg-[#1B2B3F] focus-visible:ring-white/40',
  textDanger:
    'bg-transparent text-[#B91C1C] hover:bg-[#FFDAD6]/40 focus-visible:ring-[#B91C1C]',
  textPrimary:
    'bg-transparent text-[#022448] hover:bg-[#EFF4FF] focus-visible:ring-[#1769D2]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-sm gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  icon,
  children,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-lg font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-55 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
      ) : icon ? (
        <span className="shrink-0 inline-flex items-center">{icon}</span>
      ) : null}
      {children}
    </button>
  );
}
