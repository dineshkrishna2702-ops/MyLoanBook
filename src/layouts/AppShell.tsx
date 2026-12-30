import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Archive,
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
  const [avatarError, setAvatarError] = useState(false);
  const { profile, user, logout } = useAuth();
  const navigate = useNavigate();

  const displayName =
    profile?.full_name?.trim() ||
    (typeof user?.user_metadata?.full_name === 'string' &&
      user.user_metadata.full_name.trim()) ||
    user?.email?.split('@')[0] ||
    'Account';

  const avatarUrl =
    (typeof user?.user_metadata?.avatar_url === 'string' &&
      user.user_metadata.avatar_url.trim()) ||
    (typeof user?.user_metadata?.picture === 'string' &&
      user.user_metadata.picture.trim()) ||
    null;

  const userInitial = displayName.charAt(0).toUpperCase();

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
    <div className="flex h-full flex-col justify-between px-4 py-4 sidebar-gradient">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 py-1">
          <NavLink to="/" onClick={() => setMobileOpen(false)}>
            <BrandLogo dark />
          </NavLink>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-[#C4C6CF] hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="space-y-1">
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
                  return `flex items-center gap-2 rounded-[8px] px-3 py-2.5 text-[14px] font-semibold tracking-[0.1px] transition-all ${
                    active
                      ? 'nav-active-gradient text-[#ADC8F5] shadow-[inset_0_0_0_1px_rgba(173,200,245,0.14)]'
                      : 'text-[#C4C6CF] hover:bg-white/[0.06] hover:text-white'
                  }`;
                }}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4">
        {/* Compact user profile & sign out card matching v3 PDF */}
        <div className="flex items-center justify-between gap-2 rounded-[10px] border border-white/10 bg-[#000F21]/55 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {avatarUrl && !avatarError ? (
              <img
                src={avatarUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="h-9 w-9 shrink-0 rounded-full object-cover border border-white/15"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1769D2] text-[13px] font-semibold text-white border border-white/15"
              >
                {userInitial}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold text-[#D3E4FE] leading-tight">
                {displayName}
              </p>
              {user?.email && (
                <p className="truncate text-[11px] text-[#94A3B8] leading-tight mt-0.5">
                  {user.email}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={loggingOut}
            title="Sign out"
            aria-label="Sign out"
            className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-[12px] font-medium text-[#F87171] hover:bg-white/10 hover:text-[#FCA5A5] transition-colors cursor-pointer disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8F9FF]">
      {/* Desktop sidebar with consistent global gradient (232px per v3 design system) */}
      <aside className="hidden lg:block lg:w-[232px] lg:shrink-0 border-r border-[#43474E]/70 sidebar-gradient">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile slide-over sidebar with identical global gradient */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#000F21]/65 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[240px] max-w-[85vw] border-r border-[#43474E]/70 sidebar-gradient shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-[#000F21] text-white border-b border-white/10">
          <div className="mx-auto flex min-h-[64px] w-full max-w-[1280px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-7">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-[#43474E] bg-[#102034] p-2 text-white hover:bg-[#1B2B3F] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1">{header}</div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:px-7">
          {children}
        </main>

        <footer className="border-t border-[#E2E8F0] bg-white px-4 py-3.5 text-center text-[12px] text-[#64748B] sm:px-6">
          MyLoanBook stores your personal manual entries securely. Records are
          for personal tracking and do not represent live bank connections.
        </footer>
      </div>
    </div>
  );
}
