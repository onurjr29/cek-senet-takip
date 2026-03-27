import { formatCurrency } from "@/lib/utils";

export function MoneyCell({ value, className = "" }: { value: number; className?: string }) {
  return <span className={`font-medium tabular-nums ${className}`}>{formatCurrency(value)}</span>;
}
