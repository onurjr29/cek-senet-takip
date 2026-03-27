import Link from "next/link";
import { SummaryCardGrid } from "@/components/dashboard/summary-card-grid";
import { DueDateWarningBadge } from "@/components/shared/due-date-warning-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SetupAlert } from "@/components/shared/setup-alert";
import { StatusBadge } from "@/components/shared/status-badge";
import { isSupabaseConfigured } from "@/lib/env";
import { formatCurrency, formatDate, getDifferenceTone, getStatusTone } from "@/lib/utils";
import { dashboardService } from "@/services/dashboard-service";

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dashboard" description="Genel finans görünümü, yaklaşan vadeler ve son hareketler burada yer alır." />
        <SetupAlert />
      </div>
    );
  }

  const data = await dashboardService.getData();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Toplam alacak, kalan bakiye, yaklaşan vadeler ve fatura aksiyonlarını tek ekranda yönetin."
        action={{ href: "/receivables/new", label: "Yeni alacak ekle" }}
      />
      <SummaryCardGrid stats={data.stats} />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <section className="rounded-[28px] border border-slate-200/70 bg-white p-6 shadow-sm shadow-slate-200/50">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Yaklaşan Vadeler</h2>
            <Link href="/receivables" className="text-sm font-semibold text-slate-600">
              Tümünü gör
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.upcomingDueDates.length ? (
              data.upcomingDueDates.map((item) => (
                <Link
                  key={item.id}
                  href={`/receivables/${item.id}`}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-4 transition hover:border-slate-400 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{item.company_name}</p>
                    <p className="text-sm text-slate-500">
                      {item.record_code} • {formatDate(item.due_date, true)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <DueDateWarningBadge dueDate={item.due_date} />
                    <StatusBadge label={item.status} tone={getStatusTone(item.status)} />
                  </div>
                </Link>
              ))
            ) : (
              <EmptyState title="Yaklaşan vade yok" description="Açık kayıtlar eklendiğinde burada listelenir." />
            )}
          </div>
        </section>
        <section className="rounded-[28px] border border-slate-200/70 bg-white p-6 shadow-sm shadow-slate-200/50">
          <h2 className="text-lg font-semibold text-slate-900">Kesilmesi Gereken Faturalar</h2>
          <div className="mt-4 space-y-3">
            {data.invoiceNeededRecords.length ? (
              data.invoiceNeededRecords.map((item) => (
                <Link
                  key={item.id}
                  href={`/receivables/${item.id}`}
                  className="block rounded-2xl border border-amber-200 bg-amber-50 p-4 transition hover:border-amber-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{item.company_name}</p>
                      <p className="text-sm text-slate-600">{item.record_code}</p>
                    </div>
                    <StatusBadge label="Fatura Kesilmeli" tone={getDifferenceTone(item.difference)} />
                  </div>
                  <p className="mt-3 text-sm text-slate-700">
                    Eksik fatura tutarı: <span className="font-semibold">{formatCurrency(Math.abs(Number(item.difference)))}</span>
                  </p>
                </Link>
              ))
            ) : (
              <EmptyState title="Bekleyen fatura yok" description="Eksik faturalandırılmış kayıtlar burada yer alır." />
            )}
          </div>
        </section>
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-[28px] border border-slate-200/70 bg-white p-6 shadow-sm shadow-slate-200/50 xl:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">Son Eklenen Faturalar</h2>
          <div className="mt-4 space-y-3">
            {data.recentInvoices.length ? (
              data.recentInvoices.map((invoice) => (
                <div key={invoice.id} className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{invoice.invoice_no}</p>
                    <p className="text-sm text-slate-500">
                      {invoice.company?.name ?? "-"} • {invoice.receivable?.record_code ?? "-"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">{formatCurrency(Number(invoice.invoice_amount))}</p>
                    <p className="text-xs text-slate-500">{formatDate(invoice.invoice_date)}</p>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="Fatura bulunamadı" description="Fatura kayıtları burada son eklenenler olarak görünür." />
            )}
          </div>
        </section>
        <section className="rounded-[28px] border border-slate-200/70 bg-white p-6 shadow-sm shadow-slate-200/50">
          <h2 className="text-lg font-semibold text-slate-900">Son Hareketler</h2>
          <div className="mt-4 space-y-3">
            {data.recentActivities.length ? (
              data.recentActivities.map((activity) => (
                <div key={activity.id} className="rounded-2xl border border-slate-200 p-4">
                  <p className="text-sm font-medium text-slate-800">{activity.description}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-400">{activity.action_type}</p>
                </div>
              ))
            ) : (
              <EmptyState title="Aktivite yok" description="Önemli işlemler burada görünür." />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
