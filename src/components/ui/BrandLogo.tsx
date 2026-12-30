export function BrandLogo({
  dark = false,
  subtitle,
}: {
  dark?: boolean;
  subtitle?: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex shrink-0 items-center justify-center bg-[#1769D2] shadow-xs overflow-hidden ${
          dark ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-lg bg-[#1668DC]'
        }`}
      >
        <img
          src="/favicon.png"
          alt="MyLoanBook"
          className={dark ? 'h-5 w-5 object-contain' : 'h-6 w-6 object-contain'}
        />
      </div>
      <div className="leading-tight">
        <div
          className={`font-heading font-semibold tracking-tight ${
            dark
              ? 'text-[16.5px] leading-5 text-[#D3E4FE]'
              : 'text-[16px] leading-6 font-bold tracking-[-0.4px] text-[#0F172A]'
          }`}
        >
          MyLoanBook
        </div>
        {dark && (
          <div className="text-[11px] leading-3.5 font-medium tracking-[0.15px] text-[#C4C6CF]">
            {subtitle ?? 'Manual records'}
          </div>
        )}
      </div>
    </div>
  );
}
