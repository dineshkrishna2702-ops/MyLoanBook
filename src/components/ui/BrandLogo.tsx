import { BookOpen } from 'lucide-react';

export function BrandLogo({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1668DC] text-white shadow-xs">
        <BookOpen className="h-5 w-5" />
      </div>
      <div className="leading-tight">
        <div
          className={`text-base font-bold tracking-tight ${
            dark ? 'text-white' : 'text-[#0F172A]'
          }`}
        >
          MyLoanBook
        </div>
        {dark && (
          <div className="text-[11px] font-normal text-[#94A3B8]">
            Manual records
          </div>
        )}
      </div>
    </div>
  );
}
