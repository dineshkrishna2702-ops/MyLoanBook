import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FF]">
      <header className="w-full px-5 py-5 sm:px-10 h-[76px] flex items-center">
        <div className="mx-auto flex w-full max-w-[1152px] items-center justify-between gap-4">
          <BrandLogo />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-3 py-1.5 text-[12px] font-medium text-[#475569] shadow-[0px_1px_0px_rgba(0,0,0,0.05)]">
            <Lock className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
            <span className="whitespace-nowrap">
              <span className="hidden sm:inline">Manual personal records · </span>
              Not lender-connected
            </span>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        {children}
      </main>

      <footer className="px-6 py-5 text-center text-xs text-[#64748B]">
        MyLoanBook · Personal manual-first loan &amp; EMI ledger. No automatic
        bank or lender connections.
      </footer>
    </div>
  );
}
