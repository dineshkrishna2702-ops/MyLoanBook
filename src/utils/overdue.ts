import type { LoanWithSummary } from '../types/domain';

export interface OverdueLoanItem {
  loan: LoanWithSummary;
  lastDueDate: string; // YYYY-MM-DD
  missedMonths: number;
}

/**
 * Computes whether an active loan has unrecorded EMI instalments whose due date
 * (based on start_date day-of-month) has already passed as of `today`.
 * Uses actual user-entered loan terms and recorded `full_instalment` repayments.
 */
export function computeOverdueLoans(
  loans: LoanWithSummary[],
  today: Date = new Date()
): OverdueLoanItem[] {
  const results: OverdueLoanItem[] = [];
  const todayMidnight = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  for (const loan of loans) {
    if (loan.status !== 'active') continue;
    if (loan.progress.remainingInstalments <= 0) continue;

    const start = new Date(`${loan.start_date}T00:00:00`);
    if (Number.isNaN(start.getTime())) continue;

    // Count how many monthly due dates from start_date have passed up to today
    const dueDay = start.getDate();
    let expectedDueCount = 0;
    let lastPassedDue: Date | null = null;

    for (let i = 0; i < loan.tenure_months; i += 1) {
      const dueDate = new Date(start.getFullYear(), start.getMonth() + i, dueDay);
      if (dueDate < todayMidnight) {
        expectedDueCount += 1;
        lastPassedDue = dueDate;
      } else {
        break;
      }
    }

    const missed = expectedDueCount - loan.progress.fullInstalmentsRecorded;
    if (missed > 0 && lastPassedDue) {
      const y = lastPassedDue.getFullYear();
      const m = String(lastPassedDue.getMonth() + 1).padStart(2, '0');
      const d = String(lastPassedDue.getDate()).padStart(2, '0');
      results.push({
        loan,
        lastDueDate: `${y}-${m}-${d}`,
        missedMonths: missed,
      });
    }
  }

  return results;
}
