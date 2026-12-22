import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <header className="w-full px-6 py-5 sm:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <BrandLogo />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] shadow-2xs">
            <Lock className="h-3.5 w-3.5 text-[#64748B]" />
            <span>Manual personal records · Not lender-connected</span>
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
