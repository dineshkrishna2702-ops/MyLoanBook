import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Archive,
  FilePenLine,
  LayoutGrid,
  LogOut,
  Menu,
  PlusCircle,
  ReceiptText,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { useAuth } from '../hooks/useAuth';

interface AppShellProps {
  header: ReactNode;
  children: ReactNode;
  activeNavOverride?: 'overview' | 'add' | 'ledger' | 'archived';
}

const NAV_ITEMS = [
  {
    key: 'overview' as const,
    label: 'Loan Overview',
    to: '/',
    icon: LayoutGrid,
  },
  {
    key: 'add' as const,
    label: 'Add Loan',
    to: '/loans/new',
    icon: PlusCircle,
  },
  {
    key: 'ledger' as const,
    label: 'Repayment Ledger',
    to: '/repayments',
    icon: ReceiptText,
  },
  {
    key: 'archived' as const,
    label: 'Archived Loans',
    to: '/archived',
    icon: Archive,
  },
];

export function AppShell({
  header,
  children,
  activeNavOverride,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { profile, user, logout } = useAuth();
  const navigate = useNavigate();

  const displayName =
    profile?.full_name?.trim() ||
    (typeof user?.user_metadata?.full_name === 'string' &&
      user.user_metadata.full_name.trim()) ||
    user?.email?.split('@')[0] ||
    'Account';

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between px-4 py-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-1">
          <BrandLogo dark />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.key}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => {
                  const active = activeNavOverride
                    ? activeNavOverride === item.key
                    : isActive;
                  return `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#13294B] text-white border border-white/12 shadow-2xs'
                      : 'text-[#CBD5E1] hover:bg-white/[0.06] hover:text-white border border-transparent'
                  }`;
                }}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-6">
        <div className="rounded-xl border border-white/12 bg-white/[0.03] p-3.5 text-xs leading-relaxed text-[#CBD5E1]">
          <div className="flex items-center gap-1.5 font-medium text-[#93C5FD]">
            <FilePenLine className="h-3.5 w-3.5 shrink-0" />
            <span>Personal Record Notice</span>
          </div>
          <p className="mt-1.5 text-[#94A3B8]">
            Entries are user-recorded and not connected to or confirmed by
            lenders.
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-white">
              {displayName}
            </p>
            {user?.email && (
              <p className="truncate text-[11px] text-[#94A3B8]">{user.email}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={loggingOut}
            title="Sign out"
            aria-label="Sign out"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#CBD5E1] hover:bg-white/10 hover:text-white cursor-pointer disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F9FC]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-60 lg:shrink-0 bg-[#0B192C] border-r border-white/10">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0B192C]/60 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[85vw] bg-[#0B192C] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-[#0B192C] text-white border-b border-white/10">
          <div className="mx-auto flex max-w-6xl items-start gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="mt-0.5 rounded-lg border border-white/15 bg-[#122643] p-2 text-white hover:bg-[#1A3459] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1">{header}</div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        <footer className="border-t border-[#E2E8F0] bg-white px-4 py-4 text-center text-xs text-[#64748B] sm:px-6 lg:px-8">
          MyLoanBook stores your personal manual entries securely. Records are
          for personal tracking and do not represent live bank connections.
        </footer>
      </div>
    </div>
  );
}
