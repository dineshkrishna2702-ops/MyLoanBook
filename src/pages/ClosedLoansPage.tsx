import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { LoanCard } from '../components/loans/LoanCard';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { useAuth } from '../hooks/useAuth';
import { AppShell } from '../layouts/AppShell';
import { fetchLoansWithSummary } from '../services/loanService';
import type { LoanWithSummary } from '../types/domain';

export function ClosedLoansPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState<LoanWithSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLoans = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLoansWithSummary(user.id);
      setLoans(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load closed loans.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadLoans();
  }, [loadLoans]);

  // Only completed (0 remaining instalments) or archived loans — never active incomplete loans
  const closedLoans = useMemo(
    () =>
      loans.filter(
        (loan) =>
          loan.status === 'archived' || loan.progress.remainingInstalments === 0
      ),
    [loans]
  );

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#CBD5E1] hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to loan overview</span>
      </Link>

      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#43474E] bg-[#102034] px-3 py-1 text-[12px] font-medium text-[#C4C6CF]">
        <CheckCircle2 className="h-3.5 w-3.5 text-[#86EFAC]" />
        <span>Completed &amp; archived records</span>
      </div>
    </div>
  );

  return (
    <AppShell header={header} activeNavOverride="archived">
      <div className="space-y-5">
        <div>
          <h1 className="font-heading text-[24px] font-semibold tracking-[-0.25px] text-[#0B1C30]">
            Closed Loans
          </h1>
          <p className="mt-0.5 text-[13.5px] text-[#43474E]">
            Completed and archived loans with all historical repayment records
            preserved.
          </p>
        </div>

        {loading ? (
          <LoadingState message="Loading closed loans..." />
        ) : error ? (
          <ErrorState
            title="Could not load closed loans"
            message={error}
            onRetry={() => void loadLoans()}
          />
        ) : closedLoans.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="h-6 w-6" />}
            title="No closed loans yet"
            description="Loans that are fully repaid or archived from Loan Details will appear here."
            action={
              <Link to="/">
                <Button variant="secondary">Back to Loan Overview</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {closedLoans.map((loan) => (
              <LoanCard key={loan.id} loan={loan} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
