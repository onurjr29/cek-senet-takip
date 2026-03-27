import { cn } from "@/lib/utils";

export function DataTable({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="overflow-hidden rounded-[24px] border border-slate-200/70 bg-white shadow-sm shadow-slate-200/50">
      <div className="overflow-x-auto">
        <table className={cn("min-w-full divide-y divide-slate-200 text-sm", className)}>{children}</table>
      </div>
    </div>
  );
}

export function TH({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <th className={`whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 ${className}`}>{children}</th>;
}

export function TD({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`whitespace-nowrap px-4 py-4 align-top text-slate-700 ${className}`}>{children}</td>;
}
