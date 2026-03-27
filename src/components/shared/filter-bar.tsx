export function FilterBar({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-3 rounded-[24px] border border-slate-200/70 bg-white p-4 shadow-sm shadow-slate-200/50 md:grid-cols-2 xl:grid-cols-6">{children}</div>;
}
