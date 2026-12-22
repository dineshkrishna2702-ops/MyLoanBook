import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, ArrowLeft, RotateCcw, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { LoanStatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { AppShell } from '../layouts/AppShell';
import {
  deleteLoanPermanently,
  fetchLoansWithSummary,
  setLoanStatus,
} from '../services/loanService';
import type { LoanWithSummary } from '../types/domain';
import { formatDateDDMMMYYYY, formatINR } from '../utils/formatters';

export function ArchivedLoansPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState<LoanWithSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LoanWithSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadArchived = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLoansWithSummary(user.id, 'archived');
      setLoans(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load archived loans.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadArchived();
  }, [loadArchived]);

  const handleRestore = async (loan: LoanWithSummary) => {
    if (!user) return;
    setActionError(null);
    setRestoringId(loan.id);
    try {
      await setLoanStatus(user.id, loan.id, 'active');
      setLoans((prev) => prev.filter((item) => item.id !== loan.id));
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to restore loan.'
      );
    } finally {
      setRestoringId(null);
    }
  };

  const handleDelete = async () => {
    if (!user || !deleteTarget) return;
    setActionError(null);
    setDeleting(true);
    try {
      await deleteLoanPermanently(user.id, deleteTarget.id);
      setLoans((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to remove loan.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#CBD5E1] hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to loan overview</span>
      </Link>

      <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#122643] px-3 py-1.5 text-xs font-medium text-[#CBD5E1]">
        <Archive className="h-3.5 w-3.5 text-[#93C5FD]" />
        <span>Archived records preserved</span>
      </div>
    </div>
  );

  return (
    <AppShell header={header} activeNavOverride="archived">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Archived loans
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Archiving preserves your complete repayment history. You can restore
            an archived loan to active status or permanently remove it.
          </p>
        </div>

        {actionError && (
          <ErrorState
            title="Action failed"
            message={actionError}
            onRetry={() => setActionError(null)}
          />
        )}

        {loading ? (
          <LoadingState message="Loading archived loans..." />
        ) : error ? (
          <ErrorState
            title="Could not load archived loans"
            message={error}
            onRetry={() => void loadArchived()}
          />
        ) : loans.length === 0 ? (
          <EmptyState
            icon={<Archive className="h-6 w-6" />}
            title="No archived loans"
            description="Loans you archive from Loan Details will appear here with their full repayment history intact."
            action={
              <Link to="/">
                <Button variant="secondary">Return to Loan Overview</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {loans.map((loan) => (
              <article
                key={loan.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-[#0F172A]">
                        {loan.lender_name}
                      </h2>
                      <p className="mt-0.5 text-sm text-[#475569]">
                        {loan.loan_type ? `${loan.loan_type} · ` : ''}Started{' '}
                        {formatDateDDMMMYYYY(loan.start_date)}
                      </p>
                    </div>
                    <LoanStatusBadge status="archived" />
                  </div>

                  <div className="my-4 border-t border-[#E2E8F0]" />

                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-[#64748B]">Original</p>
                      <p className="mt-0.5 font-semibold tabular-nums text-[#0F172A]">
                        {formatINR(loan.original_amount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B]">EMI</p>
                      <p className="mt-0.5 font-semibold tabular-nums text-[#0F172A]">
                        {formatINR(loan.monthly_emi)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748B]">Progress</p>
                      <p className="mt-0.5 font-semibold tabular-nums text-[#0F172A]">
                        {loan.progress.fullInstalmentsRecorded} /{' '}
                        {loan.progress.totalScheduled}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-4">
                  <Link
                    to={`/loans/${loan.id}`}
                    className="text-xs font-semibold text-[#072448] hover:text-[#1668DC]"
                  >
                    View history ({loan.repayments.length} entries)
                  </Link>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<RotateCcw className="h-3.5 w-3.5" />}
                      loading={restoringId === loan.id}
                      onClick={() => void handleRestore(loan)}
                    >
                      Restore
                    </Button>
                    <Button
                      variant="textDanger"
                      size="sm"
                      icon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => setDeleteTarget(loan)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Permanently remove loan?"
        description={
          deleteTarget
            ? `This will permanently delete "${deleteTarget.lender_name}" and all ${deleteTarget.repayments.length} repayment record(s) linked to it. This action cannot be undone.`
            : ''
        }
        confirmLabel="Permanently remove"
        confirmVariant="danger"
        loading={deleting}
      />
    </AppShell>
  );
}
