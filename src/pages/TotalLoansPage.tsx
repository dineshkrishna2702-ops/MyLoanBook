import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Plus, Search } from 'lucide-react';
import { LoanCard } from '../components/loans/LoanCard';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { useAuth } from '../hooks/useAuth';
import { AppShell } from '../layouts/AppShell';
import { fetchLoansWithSummary } from '../services/loanService';
import type { LoanWithSummary } from '../types/domain';
import { computeOverdueLoans } from '../utils/overdue';

export function TotalLoansPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState<LoanWithSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadLoans = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLoansWithSummary(user.id);
      setLoans(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load your loans.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadLoans();
  }, [loadLoans]);

  const overdueLoanIds = useMemo(() => {
    const overdue = computeOverdueLoans(
      loans.filter((l) => l.status === 'active')
    );
    return new Set(overdue.map((item) => item.loan.id));
  }, [loans]);

  const filteredLoans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return loans;
    return loans.filter((loan) => {
      const lenderMatch = loan.lender_name.toLowerCase().includes(q);
      const typeMatch = (loan.loan_type ?? '').toLowerCase().includes(q);
      return lenderMatch || typeMatch;
    });
  }, [loans, searchQuery]);

  const activeCount = loans.filter((l) => l.status === 'active').length;
  const closedCount = loans.length - activeCount;

  const header = (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#CBD5E1] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to loan overview</span>
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative w-full sm:w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4C6CF]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search lender or loan type..."
            aria-label="Search all loans"
            className="h-9 w-full rounded-[8px] border border-[#43474E] bg-[#102034] pl-9 pr-3 text-[13px] text-white placeholder:text-[#C4C6CF] focus:border-[#1769D2] focus:outline-none"
          />
        </div>

        <Link
          to="/loans/new"
          className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#D5E3FC] bg-[#022448] px-3.5 text-[13px] font-semibold text-white hover:bg-[#093768] transition-colors whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Add loan</span>
        </Link>
      </div>
    </div>
  );

  return (
    <AppShell header={header} activeNavOverride="overview">
      <div className="space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-heading text-[24px] font-semibold tracking-[-0.25px] text-[#0B1C30]">
              Total Loans
            </h1>
            <p className="mt-0.5 text-[13.5px] text-[#43474E]">
              All loans created in your MyLoanBook account ({activeCount} active
              {' · '}
              {closedCount} closed/archived).
            </p>
          </div>
          {!loading && !error && loans.length > 0 && (
            <p className="text-[12px] font-medium text-[#64748B]">
              Showing {filteredLoans.length} of {loans.length}{' '}
              {loans.length === 1 ? 'loan' : 'loans'}
            </p>
          )}
        </div>

        {loading ? (
          <LoadingState message="Loading all saved loans..." />
        ) : error ? (
          <ErrorState
            title="Could not load loans"
            message={error}
            onRetry={() => void loadLoans()}
          />
        ) : loans.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title="No loans found"
            description="You haven't added any loans yet. Add your first loan to start tracking repayments."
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
            title="No loans found"
            description={`No loans matched "${searchQuery}". Try searching by lender name or loan type.`}
            action={
              <Button variant="secondary" onClick={() => setSearchQuery('')}>
                Clear search
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredLoans.map((loan) => (
              <LoanCard
                key={loan.id}
                loan={loan}
                isOverdue={overdueLoanIds.has(loan.id)}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
