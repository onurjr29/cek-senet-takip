import type { DashboardStats } from "@/types/domain";
import { StatCard } from "@/components/shared/stat-card";

export function SummaryCardGrid({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      <StatCard title="Toplam Alacak" value={stats.totalReceivableAmount} type="currency" />
      <StatCard title="Toplam Kalan" value={stats.totalRemainingAmount} type="currency" />
      <StatCard title="Açık Kayıt Sayısı" value={stats.openReceivableCount} />
      <StatCard title="Kapalı Kayıt Sayısı" value={stats.closedReceivableCount} />
      <StatCard title="Kesilmesi Gereken Fatura" value={stats.invoiceNeededAmount} type="currency" />
    </div>
  );
}
