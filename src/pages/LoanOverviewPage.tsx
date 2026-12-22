import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Lock, Plus, Search } from 'lucide-react';
import { LoanCard } from '../components/loans/LoanCard';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { useAuth } from '../hooks/useAuth';
import { AppShell } from '../layouts/AppShell';
import { fetchLoansWithSummary } from '../services/loanService';
import type { LoanWithSummary } from '../types/domain';
import { getGreetingByHour } from '../utils/formatters';

export function LoanOverviewPage() {
  const { user, profile } = useAuth();
  const [loans, setLoans] = useState<LoanWithSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const displayName =
    profile?.full_name?.trim() ||
    (typeof user?.user_metadata?.full_name === 'string' &&
      user.user_metadata.full_name.trim()) ||
    user?.email?.split('@')[0] ||
    'there';

  const loadLoans = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLoansWithSummary(user.id, 'active');
      setLoans(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to fetch saved loans.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadLoans();
  }, [loadLoans]);

  const filteredLoans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return loans;
    return loans.filter((loan) => {
      const lenderMatch = loan.lender_name.toLowerCase().includes(q);
      const typeMatch = (loan.loan_type ?? '').toLowerCase().includes(q);
      return lenderMatch || typeMatch;
    });
  }, [loans, searchQuery]);

  const header = (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-lg font-bold text-white sm:text-xl">
          {getGreetingByHour()} {displayName}
        </h1>
        <span className="text-sm text-[#CBD5E1]">
          Here is your Loan Overview
        </span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search loans by lender or type..."
            aria-label="Search loans by lender or type"
            className="h-10 w-full rounded-lg border border-white/15 bg-[#122643] pl-10 pr-3.5 text-sm text-white placeholder:text-[#94A3B8] focus:border-[#60A5FA] focus:outline-none focus:ring-2 focus:ring-[#60A5FA]/30"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#122643] px-3 py-1.5 text-xs font-medium text-[#CBD5E1]">
            <Lock className="h-3.5 w-3.5 text-[#94A3B8]" />
            <span>Not lender-connected</span>
          </div>

          <Link to="/loans/new">
            <Button variant="accent" size="md" icon={<Plus className="h-4 w-4" />}>
              Add loan
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <AppShell header={header} activeNavOverride="overview">
      <div className="space-y-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
              Your saved loans
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Manage each loan independently. Repayment progress reflects entries
              you have recorded yourself and is not verified by your lender.
            </p>
          </div>
          {!loading && !error && loans.length > 0 && (
            <p className="text-xs font-medium text-[#64748B] shrink-0">
              {filteredLoans.length} of {loans.length} active{' '}
              {loans.length === 1 ? 'loan' : 'loans'}
            </p>
          )}
        </div>

        {loading ? (
          <LoadingState message="Loading your saved loans..." />
        ) : error ? (
          <ErrorState
            title="Could not load your loans"
            message={error}
            onRetry={() => void loadLoans()}
          />
        ) : loans.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title="No saved loans yet"
            description="Add an existing personal, vehicle, home, or education loan to start tracking your monthly EMIs and repayment progress."
            action={
              <Link to="/loans/new">
                <Button variant="primary" icon={<Plus className="h-4 w-4" />}>
                  Add your first loan
                </Button>
              </Link>
            }
          />
        ) : filteredLoans.length === 0 ? (
          <EmptyState
            icon={<Search className="h-6 w-6" />}
            title="No matching loans found"
            description={`No active loans matched "${searchQuery}". Try another lender name or loan type.`}
            action={
              <Button variant="secondary" onClick={() => setSearchQuery('')}>
                Clear search
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredLoans.map((loan) => (
              <LoanCard key={loan.id} loan={loan} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
