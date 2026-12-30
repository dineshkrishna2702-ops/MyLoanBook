import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  ProtectedRoute,
  PublicOnlyRoute,
} from './components/auth/RouteGuards';
import { AuthProvider } from './hooks/useAuth';
import { AddLoanPage } from './pages/AddLoanPage';
import { ArchivedLoansPage } from './pages/ArchivedLoansPage';
import { AuthPage } from './pages/AuthPage';
import { ClosedLoansPage } from './pages/ClosedLoansPage';
import { LoanDetailsPage } from './pages/LoanDetailsPage';
import { LoanOverviewPage } from './pages/LoanOverviewPage';
import { RepaymentLedgerPage } from './pages/RepaymentLedgerPage';
import { TotalLoansPage } from './pages/TotalLoansPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <AuthPage />
              </PublicOnlyRoute>
            }
          />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <LoanOverviewPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/loans"
            element={
              <ProtectedRoute>
                <TotalLoansPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/closed-loans"
            element={
              <ProtectedRoute>
                <ClosedLoansPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/loans/new"
            element={
              <ProtectedRoute>
                <AddLoanPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/loans/:loanId"
            element={
              <ProtectedRoute>
                <LoanDetailsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/repayments"
            element={
              <ProtectedRoute>
                <RepaymentLedgerPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/archived"
            element={
              <ProtectedRoute>
                <ArchivedLoansPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
