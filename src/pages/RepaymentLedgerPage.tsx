import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Plus, ReceiptText } from 'lucide-react';
import { RepaymentProgressCard } from '../components/loans/RepaymentProgressCard';
import { RepaymentModal } from '../components/repayments/RepaymentModal';
import { RepaymentTable } from '../components/repayments/RepaymentTable';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States';
import { LoanStatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { AppShell } from '../layouts/AppShell';
import { fetchLoansWithSummary } from '../services/loanService';
import {
  addRepayment,
  deleteRepayment,
  updateRepayment,
} from '../services/repaymentService';
import type { RepaymentRow } from '../types/database';
import type { LoanWithSummary, RepaymentPayload } from '../types/domain';

export function RepaymentLedgerPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState<LoanWithSummary[]>([]);
  const [selectedLoanId, setSelectedLoanId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [repaymentModalOpen, setRepaymentModalOpen] = useState(false);
  const [editingRepayment, setEditingRepayment] = useState<RepaymentRow | null>(
    null
  );
  const [removeTarget, setRemoveTarget] = useState<RepaymentRow | null>(null);
  const [removing, setRemoving] = useState(false);

  const loadLoans = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLoansWithSummary(user.id);
      setLoans(data);
      setSelectedLoanId((prev) => {
        if (prev && data.some((l) => l.id === prev)) return prev;
        const firstActive = data.find((l) => l.status === 'active');
        return firstActive?.id ?? data[0]?.id ?? '';
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load repayment ledger.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadLoans();
  }, [loadLoans]);

  const selectedLoan = loans.find((l) => l.id === selectedLoanId) ?? null;

  const handleSaveRepayment = async (
    payload: RepaymentPayload,
    repaymentId?: string
  ) => {
    if (!user) return;
    if (repaymentId) {
      await updateRepayment(user.id, repaymentId, payload);
    } else {
      await addRepayment(user.id, payload);
    }
    await loadLoans();
  };

  const handleDeleteRepayment = async () => {
    if (!user || !removeTarget) return;
    setRemoving(true);
    try {
      await deleteRepayment(user.id, removeTarget.id);
      setRemoveTarget(null);
      await loadLoans();
    } finally {
      setRemoving(false);
    }
  };

  const header = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#CBD5E1] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Loan overview</span>
        </Link>

        {loans.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-[#CBD5E1]">
            <span className="hidden sm:inline">Loan ledger:</span>
            <select
              aria-label="Select loan for repayment ledger"
              value={selectedLoanId}
              onChange={(e) => setSelectedLoanId(e.target.value)}
              className="h-8 max-w-[260px] rounded-lg border border-white/15 bg-[#122643] px-2.5 text-xs font-medium text-white focus:border-[#60A5FA] focus:outline-none"
            >
              {loans.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.lender_name}
                  {item.loan_type ? ` — ${item.loan_type}` : ''}
                  {item.status === 'archived' ? ' (Archived)' : ''}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {selectedLoan && (
        <Link
          to={`/loans/${selectedLoan.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#93C5FD] hover:text-white"
        >
          <span>Open full loan details</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );

  return (
    <AppShell header={header} activeNavOverride="ledger">
      {loading ? (
        <LoadingState message="Loading repayment ledger..." />
      ) : error ? (
        <ErrorState
          title="Could not load repayment ledger"
          message={error}
          onRetry={() => void loadLoans()}
        />
      ) : !selectedLoan ? (
        <EmptyState
          icon={<ReceiptText className="h-6 w-6" />}
          title="Add a loan to start your repayment ledger"
          description="Each loan maintains an independent repayment ledger. Add your first loan to record monthly EMIs, partial payments, and extra payments."
          action={
            <Link to="/loans/new">
              <Button variant="primary" icon={<Plus className="h-4 w-4" />}>
                Add existing loan
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                  {selectedLoan.lender_name} — Repayment Ledger
                </h1>
                <LoanStatusBadge status={selectedLoan.status} />
              </div>
              <p className="mt-1 text-sm text-[#475569]">
                {selectedLoan.loan_type ? `${selectedLoan.loan_type} · ` : ''}
                Independent personal repayment history
              </p>
            </div>

            <Button
              variant="primary"
              size="md"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditingRepayment(null);
                setRepaymentModalOpen(true);
              }}
            >
              Record repayment
            </Button>
          </div>

          <RepaymentProgressCard progress={selectedLoan.progress} />

          <RepaymentTable
            repayments={selectedLoan.repayments}
            onAdd={() => {
              setEditingRepayment(null);
              setRepaymentModalOpen(true);
            }}
            onEdit={(rep) => {
              setEditingRepayment(rep);
              setRepaymentModalOpen(true);
            }}
            onRemove={(rep) => setRemoveTarget(rep)}
          />

          <RepaymentModal
            open={repaymentModalOpen}
            onClose={() => {
              setRepaymentModalOpen(false);
              setEditingRepayment(null);
            }}
            loanId={selectedLoan.id}
            defaultEmiAmount={selectedLoan.monthly_emi}
            editingRepayment={editingRepayment}
            onSave={handleSaveRepayment}
          />

          <ConfirmDialog
            open={Boolean(removeTarget)}
            onClose={() => setRemoveTarget(null)}
            onConfirm={handleDeleteRepayment}
            title="Remove repayment entry?"
            description="Removing this entry will immediately update your repayment progress and history."
            confirmLabel="Remove entry"
            confirmVariant="danger"
            loading={removing}
          />
        </div>
      )}
    </AppShell>
  );
}
