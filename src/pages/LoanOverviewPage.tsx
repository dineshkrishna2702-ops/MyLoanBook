import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  Plus,
  Search,
  Wallet,
} from 'lucide-react';
import { LoanCard } from '../components/loans/LoanCard';
import { OverdueModal } from '../components/loans/OverdueModal';
import { RepaymentModal } from '../components/repayments/RepaymentModal';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { SourceBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { AppShell } from '../layouts/AppShell';
import { fetchLoansWithSummary } from '../services/loanService';
import { addRepayment } from '../services/repaymentService';
import type { LoanWithSummary, RepaymentPayload } from '../types/domain';
import {
  formatClassificationLabel,
  formatDateDDMMMYYYY,
  formatINR,
  getGreetingByHour,
} from '../utils/formatters';
import { computeOverdueLoans, type OverdueLoanItem } from '../utils/overdue';

export function LoanOverviewPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [allLoans, setAllLoans] = useState<LoanWithSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [overdueModalOpen, setOverdueModalOpen] = useState(false);
  const [selectedOverdueItem, setSelectedOverdueItem] =
    useState<OverdueLoanItem | null>(null);
  const [payingOverdueItem, setPayingOverdueItem] =
    useState<OverdueLoanItem | null>(null);
  const [paymentSuccessMessage, setPaymentSuccessMessage] = useState<
    string | null
  >(null);

  const cardsScrollRef = useRef<HTMLDivElement | null>(null);

  const scrollCards = (direction: 'left' | 'right') => {
    const container = cardsScrollRef.current;
    if (!container) return;
    const distance = Math.max(container.clientWidth * 0.72, 340);
    container.scrollBy({
      left: direction === 'right' ? distance : -distance,
      behavior: 'smooth',
    });
  };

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
      const data = await fetchLoansWithSummary(user.id);
      setAllLoans(data);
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

  const activeLoans = useMemo(
    () =>
      allLoans.filter(
        (l) => l.status === 'active' && l.progress.remainingInstalments > 0
      ),
    [allLoans]
  );

  const closedLoans = useMemo(
    () =>
      allLoans.filter(
        (l) => l.status === 'archived' || l.progress.remainingInstalments === 0
      ),
    [allLoans]
  );

  const overdueItems = useMemo(
    () => computeOverdueLoans(activeLoans),
    [activeLoans]
  );

  const overdueByLoanId = useMemo(
    () => new Map(overdueItems.map((item) => [item.loan.id, item])),
    [overdueItems]
  );

  const pendingEmis = useMemo(
    () =>
      activeLoans.reduce(
        (sum, l) => sum + l.progress.remainingInstalments,
        0
      ),
    [activeLoans]
  );

  const filteredLoans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeLoans;
    return activeLoans.filter((loan) => {
      const lenderMatch = loan.lender_name.toLowerCase().includes(q);
      const typeMatch = (loan.loan_type ?? '').toLowerCase().includes(q);
      return lenderMatch || typeMatch;
    });
  }, [activeLoans, searchQuery]);

  const recentRepayments = useMemo(() => {
    const flat = allLoans.flatMap((loan) =>
      loan.repayments.map((rep) => ({
        ...rep,
        lenderName: loan.lender_name,
        loanType: loan.loan_type,
      }))
    );
    return flat
      .sort((a, b) => b.payment_date.localeCompare(a.payment_date))
      .slice(0, 8);
  }, [allLoans]);

  const handlePayLastMonthEmi = (item: OverdueLoanItem) => {
    setOverdueModalOpen(false);
    setSelectedOverdueItem(null);
    setPayingOverdueItem(item);
  };

  const handleSaveOverdueRepayment = async (payload: RepaymentPayload) => {
    if (!user || !payingOverdueItem) return;
    await addRepayment(user.id, payload);
    const paidLender = payingOverdueItem.loan.lender_name;
    setPayingOverdueItem(null);
    setPaymentSuccessMessage(
      `EMI payment recorded for ${paidLender}. Overdue count and notification status updated.`
    );
    window.setTimeout(() => setPaymentSuccessMessage(null), 5000);
    await loadLoans();
  };

  // Restored greeting size, tighter vertical spacing, and slightly smaller search bar
  const header = (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <h1 className="font-heading text-[16px] font-normal leading-6 tracking-[-0.1px] text-[#FAFAFA]">
          {getGreetingByHour()}{' '}
          <span className="font-medium text-[22px] leading-7 text-[#1769D2]">
            {displayName}
          </span>
        </h1>
        <span className="text-[12px] font-normal text-[#C4C6CF]">
          Here is your Loan Details.
        </span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4C6CF]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search loans by lender or type..."
            aria-label="Search loans by lender or type"
            className="h-[40px] w-full rounded-[8px] border border-[#43474E] bg-[#102034] pl-9 pr-3 text-[13px] text-white placeholder:text-[#C4C6CF] focus:border-[#1769D2] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#43474E] bg-[#102034] px-3 py-1 text-[12px] font-medium text-[#C4C6CF]">
            <Lock className="h-3.5 w-3.5 text-[#C4C6CF]" />
            <span>Not lender-connected</span>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedOverdueItem(null);
              setOverdueModalOpen(true);
            }}
            title={
              overdueItems.length > 0
                ? `${overdueItems.length} overdue EMI reminder(s)`
                : 'No overdue EMIs'
            }
            aria-label="Notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#43474E] bg-[#102034] text-[#C4C6CF] hover:text-white transition-colors cursor-pointer"
          >
            <Bell className="h-[17px] w-[17px]" />
            {overdueItems.length > 0 && (
              <span
                aria-label="Overdue notification indicator"
                className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#E33629]"
              />
            )}
          </button>

          <Link
            to="/loans/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#D5E3FC] bg-[#022448] px-3.5 text-[13px] font-semibold text-white hover:bg-[#093768] transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add loan</span>
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <AppShell header={header} activeNavOverride="overview">
      <div className="space-y-6">
        {paymentSuccessMessage && (
          <div
            role="status"
            className="flex items-center gap-2.5 rounded-[10px] border border-[#86EFAC] bg-[#F0FDF4] px-4 py-3 text-[13px] font-medium text-[#15803D]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{paymentSuccessMessage}</span>
          </div>
        )}

        {/* Heading */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-[24px] font-semibold leading-8 tracking-[-0.25px] text-[#0B1C30]">
              Your saved loans
            </h2>
            <p className="mt-0.5 text-[13.5px] leading-5 text-[#43474E]">
              Manage each loan independently. Repayment progress reflects entries
              you have recorded yourself and is not verified by your lender.
            </p>
          </div>
          {!loading && !error && activeLoans.length > 0 && (
            <p className="text-[12px] font-medium text-[#64748B] shrink-0">
              {filteredLoans.length} of {activeLoans.length} active{' '}
              {activeLoans.length === 1 ? 'loan' : 'loans'}
            </p>
          )}
        </div>

        {/* 4 Clickable Summary Metric Cards */}
        {!loading && !error && (
          <section
            aria-label="Loan summary metrics"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {/* Card 1: Total Loans -> /loans */}
            <Link
              to="/loans"
              className="flex flex-col justify-between gap-2.5 rounded-[12px] border border-[#1E3A5F] kpi-primary-gradient p-5 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-medium text-[#D5E3FF]">
                  Total loans
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#1B2B3F]/75 text-[#ADC8F5]">
                  <Wallet className="h-4 w-4" />
                </span>
              </div>
              <p className="font-heading text-[32px] font-bold leading-9 tracking-[-0.25px] text-white tabular-nums">
                {allLoans.length}
              </p>
              <p className="text-[12px] leading-4 text-[#D5E3FF]">
                {activeLoans.length} active · {closedLoans.length} closed/archived
              </p>
            </Link>

            {/* Card 2: Pending EMIs -> /repayments */}
            <Link
              to="/repayments"
              className="flex flex-col justify-between gap-2.5 rounded-[12px] border border-[#C4C6CF] bg-white p-5 transition-all hover:border-[#022448]/45 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-medium text-[#43474E]">
                  Pending EMIs
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#EFF4FF] text-[#022448]">
                  <Clock className="h-4 w-4" />
                </span>
              </div>
              <p className="font-heading text-[32px] font-bold leading-9 tracking-[-0.25px] text-[#0B1C30] tabular-nums">
                {pendingEmis}
              </p>
              <p className="text-[12px] leading-4 text-[#43474E]">
                Remaining instalments across active loans
              </p>
            </Link>

            {/* Card 3: Overdue -> Opens Attention Modal */}
            <button
              type="button"
              onClick={() => {
                setSelectedOverdueItem(null);
                setOverdueModalOpen(true);
              }}
              className={`flex flex-col justify-between gap-2.5 rounded-[12px] border bg-white p-5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] ${
                overdueItems.length > 0
                  ? 'border-[#FCA5A5] hover:border-[#B91C1C]'
                  : 'border-[#C4C6CF] hover:border-[#022448]/45'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-[15px] font-medium text-[#43474E]">
                  Overdue
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#FFDBCA]/65 text-[#B45309]">
                  <AlertTriangle className="h-4 w-4" />
                </span>
              </div>
              <p
                className={`font-heading text-[32px] font-bold leading-9 tracking-[-0.25px] tabular-nums ${
                  overdueItems.length > 0 ? 'text-[#B91C1C]' : 'text-[#0B1C30]'
                }`}
              >
                {overdueItems.length}
              </p>
              <p className="text-[12px] leading-4 text-[#43474E]">
                {overdueItems.length > 0
                  ? 'Click to review unrecorded EMIs'
                  : 'Not lender-verified · Personal status'}
              </p>
            </button>

            {/* Card 4: Closed Loans -> /closed-loans */}
            <Link
              to="/closed-loans"
              className="flex flex-col justify-between gap-2.5 rounded-[12px] border border-[#C4C6CF] bg-white p-5 transition-all hover:border-[#022448]/45 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-medium text-[#43474E]">
                  Closed loans
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#C5FFCA]/75 text-[#006D30]">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
              </div>
              <p className="font-heading text-[32px] font-bold leading-9 tracking-[-0.25px] text-[#0B1C30] tabular-nums">
                {closedLoans.length}
              </p>
              <p className="text-[12px] leading-4 text-[#43474E]">
                Historical repayment records preserved
              </p>
            </Link>
          </section>
        )}

        {/* Active Loans Grid */}
        {loading ? (
          <LoadingState message="Loading your saved loans..." />
        ) : error ? (
          <ErrorState
            title="Could not load your loans"
            message={error}
            onRetry={() => void loadLoans()}
          />
        ) : activeLoans.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title="No active loans"
            description={
              allLoans.length === 0
                ? 'Add an existing personal, vehicle, home, or education loan to start tracking your monthly EMIs and repayment progress.'
                : 'All your saved loans are currently closed or archived. You can view them under Closed Loans or add a new loan.'
            }
            action={
              <Link to="/loans/new">
                <Button variant="primary" icon={<Plus className="h-4 w-4" />}>
                  Add loan
                </Button>
              </Link>
            }
          />
        ) : filteredLoans.length === 0 ? (
          <EmptyState
            icon={<Search className="h-6 w-6" />}
            title="No Loans Found"
            description={`No active loans matched "${searchQuery}". Try another lender name or loan type.`}
            action={
              <Button variant="secondary" onClick={() => setSearchQuery('')}>
                Clear search
              </Button>
            }
          />
        ) : (
          <div className="relative">
            {filteredLoans.length > 2 && (
              <div className="mb-2 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollCards('left')}
                  aria-label="Scroll loans left"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#C4C6CF] bg-white text-[#0B1C30] hover:bg-[#EFF4FF] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCards('right')}
                  aria-label="Scroll loans right"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#C4C6CF] bg-white text-[#0B1C30] hover:bg-[#EFF4FF] transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            <div
              ref={cardsScrollRef}
              onWheel={(e) => {
                if (e.deltaY !== 0 && !e.shiftKey) {
                  const el = cardsScrollRef.current;
                  if (el && el.scrollWidth > el.clientWidth) {
                    const atStart = el.scrollLeft === 0 && e.deltaY < 0;
                    const atEnd =
                      el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 &&
                      e.deltaY > 0;
                    if (!atStart && !atEnd) {
                      e.preventDefault();
                      el.scrollLeft += e.deltaY;
                    }
                  }
                }
              }}
              className="flex flex-nowrap gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-1"
            >
              {filteredLoans.map((loan) => {
                const overdueEntry = overdueByLoanId.get(loan.id);
                return (
                  <div
                    key={loan.id}
                    className="w-[82vw] max-w-[365px] sm:w-[330px] lg:w-[355px] xl:w-[365px] shrink-0 snap-start"
                  >
                    <LoanCard
                      loan={loan}
                      isOverdue={Boolean(overdueEntry)}
                      onOverdueClick={() => {
                        if (overdueEntry) {
                          setSelectedOverdueItem(overdueEntry);
                          setOverdueModalOpen(true);
                        }
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recent EMI and Repayment Entries Table */}
        {!loading && !error && allLoans.length > 0 && (
          <section className="rounded-[12px] border border-[#C4C6CF] bg-white overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-4">
              <div>
                <h3 className="font-heading text-[16px] font-semibold text-[#0B1C30]">
                  Recent EMI and repayment entries
                </h3>
                <p className="text-[12px] text-[#43474E]">
                  Latest personal repayment records across your loans
                </p>
              </div>
              <Link
                to="/repayments"
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#022448] hover:text-[#1769D2]"
              >
                <span>Open full ledger</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            {recentRepayments.length === 0 ? (
              <div className="px-6 py-10 text-center text-[13.5px] text-[#64748B]">
                No repayment entries recorded yet. Open any loan card to record
                your first EMI payment.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#EFF4FF] text-[12px] font-semibold text-[#43474E] divide-x divide-[#E2E8F0]">
                      <th className="py-3 px-5">Loan &amp; lender</th>
                      <th className="py-3 px-4">Payment date</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Classification</th>
                      <th className="py-3 px-5 text-right">
                        Source &amp; status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-[13.5px]">
                    {recentRepayments.map((entry) => (
                      <tr
                        key={entry.id}
                        onClick={() => navigate(`/loans/${entry.loan_id}`)}
                        className="cursor-pointer hover:bg-[#F8F9FF] transition-colors divide-x divide-[#E2E8F0]"
                      >
                        <td className="py-3 px-5">
                          <p className="font-semibold text-[#0B1C30]">
                            {entry.lenderName}
                          </p>
                          {entry.loanType && (
                            <p className="text-[12px] text-[#64748B]">
                              {entry.loanType}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-4 text-[#43474E] whitespace-nowrap">
                          {formatDateDDMMMYYYY(entry.payment_date)}
                        </td>
                        <td className="py-3 px-4 font-semibold tabular-nums text-[#0B1C30] whitespace-nowrap">
                          {formatINR(entry.amount)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center rounded-full bg-[#EFF4FF] border border-[#DCE5F2] px-2.5 py-0.5 text-[12px] font-medium text-[#1E3A8A]">
                            {formatClassificationLabel(entry.classification)}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right whitespace-nowrap">
                          <SourceBadge
                            source={entry.information_source}
                            status={entry.payment_status}
                            compact
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Overdue Attention Modal */}
      <OverdueModal
        open={overdueModalOpen}
        items={selectedOverdueItem ? [selectedOverdueItem] : overdueItems}
        onClose={() => {
          setOverdueModalOpen(false);
          setSelectedOverdueItem(null);
        }}
        onPayLastMonthEmi={handlePayLastMonthEmi}
      />

      {/* Real Repayment Recording Modal triggered from "Pay last month EMI" */}
      {payingOverdueItem && (
        <RepaymentModal
          open={Boolean(payingOverdueItem)}
          onClose={() => setPayingOverdueItem(null)}
          loanId={payingOverdueItem.loan.id}
          defaultEmiAmount={payingOverdueItem.loan.monthly_emi}
          defaultPaymentDate={payingOverdueItem.lastDueDate}
          defaultNotes={`Overdue EMI recorded for ${formatDateDDMMMYYYY(
            payingOverdueItem.lastDueDate
          )}`}
          editingRepayment={null}
          onSave={handleSaveOverdueRepayment}
        />
      )}
    </AppShell>
  );
}
