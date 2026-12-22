import type {
  InformationSource,
  PaymentStatus,
  RepaymentClassification,
} from '../types/database';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

/**
 * Formats a number in Indian Rupee grouping (e.g. ₹2,00,000 or ₹1,62,400.50).
 */
export function formatINR(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  const hasDecimals = Math.round(value * 100) % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(value);
}

/**
 * Formats a YYYY-MM-DD or ISO date string into "DD MMM YYYY" (e.g. "05 Apr 2026").
 */
export function formatDateDDMMMYYYY(value: string | null | undefined): string {
  if (!value) return '—';
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const monthIdx = Number(dateOnlyMatch[2]) - 1;
    const day = Number(dateOnlyMatch[3]);
    if (monthIdx >= 0 && monthIdx < 12 && day >= 1 && day <= 31) {
      return `${String(day).padStart(2, '0')} ${MONTHS[monthIdx]} ${year}`;
    }
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  const day = String(parsed.getDate()).padStart(2, '0');
  const month = MONTHS[parsed.getMonth()];
  const year = parsed.getFullYear();
  return `${day} ${month} ${year}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getGreetingByHour(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function formatClassificationLabel(
  classification: RepaymentClassification
): string {
  switch (classification) {
    case 'full_instalment':
      return 'Full instalment';
    case 'partial_payment':
      return 'Partial payment';
    case 'additional_payment':
      return 'Additional payment';
  }
}

export function formatSourceLabel(source: InformationSource): string {
  return source === 'lender_statement' ? 'Lender statement' : 'User-entered';
}

export function formatPaymentStatusLabel(status: PaymentStatus): string {
  return status === 'confirmed' ? 'Confirmed' : 'Recorded';
}

export function formatSourceAndStatus(
  source: InformationSource,
  status: PaymentStatus
): string {
  return `${formatSourceLabel(source)} · ${formatPaymentStatusLabel(status)}`;
}
