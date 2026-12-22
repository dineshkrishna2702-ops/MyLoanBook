import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

function FullPageLoader() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F9FC]">
      <Loader2 className="h-7 w-7 animate-spin text-[#1668DC]" />
      <p className="mt-3 text-sm font-medium text-[#475569]">
        Loading your loan book...
      </p>
    </div>
  );
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, configured } = useAuth();
  const location = useLocation();

  if (loading) {
    return <FullPageLoader />;
  }

  if (!configured || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, loading, configured } = useAuth();

  if (loading) {
    return <FullPageLoader />;
  }

  if (configured && user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
