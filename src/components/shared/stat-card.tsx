import { formatCurrency } from "@/lib/utils";

export function StatCard({
  title,
  value,
  hint,
  type = "number",
}: {
  title: string;
  value: number;
  hint?: string;
  type?: "number" | "currency";
}) {
  return (
    <div className="rounded-[24px] border border-slate-200/70 bg-white p-5 shadow-sm shadow-slate-200/50">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
        {type === "currency" ? formatCurrency(value) : new Intl.NumberFormat("tr-TR").format(value)}
      </p>
      {hint ? <p className="mt-2 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}
