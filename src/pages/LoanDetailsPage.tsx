import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { EditLoanModal } from '../components/loans/EditLoanModal';
import { LoanTermsCard } from '../components/loans/LoanTermsCard';
import { OutstandingCard } from '../components/loans/OutstandingCard';
import { RepaymentProgressCard } from '../components/loans/RepaymentProgressCard';
import { OutstandingModal } from '../components/repayments/OutstandingModal';
import { RepaymentModal } from '../components/repayments/RepaymentModal';
import { RepaymentTable } from '../components/repayments/RepaymentTable';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Modal } from '../components/ui/Modal';
import { ErrorState, LoadingState } from '../components/ui/States';
import { LoanStatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { AppShell } from '../layouts/AppShell';
import {
  deleteLoanPermanently,
  fetchLoanDetails,
  fetchLoansWithSummary,
  setLoanStatus,
  updateLoan,
} from '../services/loanService';
import {
  clearOutstandingBalance,
  upsertOutstandingBalance,
} from '../services/outstandingService';
import {
  addRepayment,
  deleteRepayment,
  updateRepayment,
} from '../services/repaymentService';
import type { RepaymentRow } from '../types/database';
import type {
  LoanPayload,
  LoanWithSummary,
  OutstandingPayload,
  RepaymentPayload,
} from '../types/domain';

export function LoanDetailsPage() {
  const { loanId } = useParams<{ loanId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loan, setLoan] = useState<LoanWithSummary | null>(null);
  const [allLoans, setAllLoans] = useState<LoanWithSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const [editLoanOpen, setEditLoanOpen] = useState(false);
  const [archiveMenuOpen, setArchiveMenuOpen] = useState(false);
  const [confirmRemoveLoanOpen, setConfirmRemoveLoanOpen] = useState(false);
  const [loanActionLoading, setLoanActionLoading] = useState(false);

  const [repaymentModalOpen, setRepaymentModalOpen] = useState(false);
  const [editingRepayment, setEditingRepayment] = useState<RepaymentRow | null>(
    null
  );
  const [removeRepaymentTarget, setRemoveRepaymentTarget] =
    useState<RepaymentRow | null>(null);
  const [removingRepayment, setRemovingRepayment] = useState(false);

  const [outstandingModalOpen, setOutstandingModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    if (!user || !loanId) return;
    setLoading(true);
    setError(null);
    try {
      const [detail, list] = await Promise.all([
        fetchLoanDetails(user.id, loanId),
        fetchLoansWithSummary(user.id),
      ]);
      if (!detail) {
        setError('This loan could not be found or you do not have access.');
        setLoan(null);
      } else {
        setLoan(detail);
      }
      setAllLoans(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load loan details.'
      );
    } finally {
      setLoading(false);
    }
  }, [user, loanId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const reloadLoanOnly = useCallback(async () => {
    if (!user || !loanId) return;
    const detail = await fetchLoanDetails(user.id, loanId);
    if (detail) setLoan(detail);
  }, [user, loanId]);

  const handleSaveLoan = async (payload: LoanPayload) => {
    if (!user || !loan) return;
    await updateLoan(user.id, loan.id, payload);
    await reloadLoanOnly();
    const list = await fetchLoansWithSummary(user.id);
    setAllLoans(list);
  };

  const handleArchiveToggle = async () => {
    if (!user || !loan) return;
    setLoanActionLoading(true);
    setBannerError(null);
    try {
      const nextStatus = loan.status === 'active' ? 'archived' : 'active';
      await setLoanStatus(user.id, loan.id, nextStatus);
      await reloadLoanOnly();
      setArchiveMenuOpen(false);
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Unable to update loan status.'
      );
    } finally {
      setLoanActionLoading(false);
    }
  };

  const handlePermanentRemove = async () => {
    if (!user || !loan) return;
    setLoanActionLoading(true);
    setBannerError(null);
    try {
      await deleteLoanPermanently(user.id, loan.id);
      navigate('/', { replace: true });
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Unable to remove loan.'
      );
      setLoanActionLoading(false);
    }
  };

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
    await reloadLoanOnly();
  };

  const handleDeleteRepayment = async () => {
    if (!user || !removeRepaymentTarget) return;
    setRemovingRepayment(true);
    setBannerError(null);
    try {
      await deleteRepayment(user.id, removeRepaymentTarget.id);
      setRemoveRepaymentTarget(null);
      await reloadLoanOnly();
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Unable to remove repayment entry.'
      );
    } finally {
      setRemovingRepayment(false);
    }
  };

  const handleSaveOutstanding = async (payload: OutstandingPayload) => {
    if (!user) return;
    await upsertOutstandingBalance(user.id, payload);
    await reloadLoanOnly();
  };

  const handleClearOutstanding = async () => {
    if (!user || !loan) return;
    await clearOutstandingBalance(user.id, loan.id);
    await reloadLoanOnly();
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

        {allLoans.length > 0 && loan && (
          <div className="flex items-center gap-2 text-xs text-[#CBD5E1]">
            <span className="hidden sm:inline">Switch loan:</span>
            <select
              aria-label="Switch between saved loans"
              value={loan.id}
              onChange={(e) => navigate(`/loans/${e.target.value}`)}
              className="h-8 max-w-[260px] rounded-lg border border-[#43474E] bg-[#102034] px-2.5 text-xs font-medium text-white focus:border-[#1769D2] focus:outline-none"
            >
              {allLoans.map((item) => (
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

      {loan && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghostDark"
            size="sm"
            icon={<Pencil className="h-3.5 w-3.5" />}
            onClick={() => setEditLoanOpen(true)}
          >
            Edit loan
          </Button>
          <Button
            variant="ghostDark"
            size="sm"
            icon={<Archive className="h-3.5 w-3.5" />}
            onClick={() => setArchiveMenuOpen(true)}
          >
            Archive / Remove
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <AppShell header={header} activeNavOverride="ledger">
      {loading ? (
        <LoadingState message="Loading loan details and repayment ledger..." />
      ) : error || !loan ? (
        <ErrorState
          title="Loan details unavailable"
          message={error ?? 'This loan record could not be loaded.'}
          onRetry={() => void loadData()}
        />
      ) : (
        <div className="space-y-6">
          {bannerError && (
            <ErrorState
              title="Operation failed"
              message={bannerError}
              onRetry={() => setBannerError(null)}
            />
          )}

          {/* Title row */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-[26px]">
                  {loan.lender_name}
                </h1>
                <LoanStatusBadge status={loan.status} />
              </div>
              <p className="mt-1 text-sm text-[#475569]">
                {loan.loan_type ? `${loan.loan_type} · ` : ''}Personal record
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

          {/* Bento grid: Loan Terms + Progress + Outstanding */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <LoanTermsCard loan={loan} />
            </div>

            <div className="space-y-5 lg:col-span-5">
              <RepaymentProgressCard progress={loan.progress} />
              <OutstandingCard
                outstanding={loan.outstandingBalance}
                onUpdateClick={() => setOutstandingModalOpen(true)}
              />
            </div>
          </div>

          {/* Repayment History */}
          <RepaymentTable
            repayments={loan.repayments}
            onAdd={() => {
              setEditingRepayment(null);
              setRepaymentModalOpen(true);
            }}
            onEdit={(rep) => {
              setEditingRepayment(rep);
              setRepaymentModalOpen(true);
            }}
            onRemove={(rep) => setRemoveRepaymentTarget(rep)}
          />

          {/* Modals */}
          <EditLoanModal
            open={editLoanOpen}
            onClose={() => setEditLoanOpen(false)}
            loan={loan}
            onSave={handleSaveLoan}
          />

          <RepaymentModal
            open={repaymentModalOpen}
            onClose={() => {
              setRepaymentModalOpen(false);
              setEditingRepayment(null);
            }}
            loanId={loan.id}
            defaultEmiAmount={loan.monthly_emi}
            editingRepayment={editingRepayment}
            onSave={handleSaveRepayment}
          />

          <OutstandingModal
            open={outstandingModalOpen}
            onClose={() => setOutstandingModalOpen(false)}
            loanId={loan.id}
            currentOutstanding={loan.outstandingBalance}
            onSave={handleSaveOutstanding}
            onClear={handleClearOutstanding}
          />

          <Modal
            open={archiveMenuOpen}
            onClose={() => setArchiveMenuOpen(false)}
            title="Manage loan status"
            subtitle={`Choose whether to ${
              loan.status === 'active' ? 'archive' : 'restore'
            } or permanently remove "${loan.lender_name}".`}
            maxWidthClass="max-w-md"
          >
            <div className="space-y-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2">
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  {loan.status === 'active'
                    ? 'Archive this loan'
                    : 'Restore to active loans'}
                </h3>
                <p className="text-xs leading-relaxed text-[#475569]">
                  {loan.status === 'active'
                    ? 'Moves this loan to Archived Loans without deleting any repayment history.'
                    : 'Moves this loan back to your active Loan Overview.'}
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={
                    loan.status === 'active' ? (
                      <Archive className="h-3.5 w-3.5" />
                    ) : (
                      <RotateCcw className="h-3.5 w-3.5" />
                    )
                  }
                  loading={loanActionLoading}
                  onClick={() => void handleArchiveToggle()}
                >
                  {loan.status === 'active' ? 'Archive loan' : 'Restore loan'}
                </Button>
              </div>

              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 space-y-2">
                <h3 className="text-sm font-semibold text-[#991B1B]">
                  Permanently remove loan
                </h3>
                <p className="text-xs leading-relaxed text-[#B91C1C]">
                  Deletes this loan and all {loan.repayments.length} recorded
                  repayment entries. This cannot be undone.
                </p>
                <Button
                  variant="danger"
                  size="sm"
                  icon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={() => {
                    setArchiveMenuOpen(false);
                    setConfirmRemoveLoanOpen(true);
                  }}
                >
                  Remove permanently
                </Button>
              </div>
            </div>
          </Modal>

          <ConfirmDialog
            open={confirmRemoveLoanOpen}
            onClose={() => setConfirmRemoveLoanOpen(false)}
            onConfirm={handlePermanentRemove}
            title="Permanently remove loan?"
            description={`Are you sure you want to permanently remove "${loan.lender_name}" and all ${loan.repayments.length} repayment entries? This cannot be undone.`}
            confirmLabel="Remove loan"
            confirmVariant="danger"
            loading={loanActionLoading}
          />

          <ConfirmDialog
            open={Boolean(removeRepaymentTarget)}
            onClose={() => setRemoveRepaymentTarget(null)}
            onConfirm={handleDeleteRepayment}
            title="Remove repayment entry?"
            description="Removing this entry will immediately update your repayment progress and history."
            confirmLabel="Remove entry"
            confirmVariant="danger"
            loading={removingRepayment}
          />
        </div>
      )}
    </AppShell>
  );
}
