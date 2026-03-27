import Link from "next/link";
import { deleteInvoiceAction } from "@/app/actions/invoice-actions";
import { InvoiceForm } from "@/components/forms/invoice-form";
import { ReceivableForm } from "@/components/forms/receivable-form";
import { DataTable, TD, TH } from "@/components/shared/data-table";
import { DueDateWarningBadge } from "@/components/shared/due-date-warning-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { MoneyCell } from "@/components/shared/money-cell";
import { PageHeader } from "@/components/shared/page-header";
import { SetupAlert } from "@/components/shared/setup-alert";
import { StatusBadge } from "@/components/shared/status-badge";
import { isSupabaseConfigured } from "@/lib/env";
import { formatDate, getDifferenceTone, getStatusTone } from "@/lib/utils";
import { companyService } from "@/services/company-service";
import { receivableService } from "@/services/receivable-service";

export default async function ReceivableDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const invoiceId = Array.isArray(query.invoiceId) ? query.invoiceId[0] : query.invoiceId;

  if (!isSupabaseConfigured()) {
    return (
      <div className="space-y-6">
        <PageHeader title="Alacak Detayı" description="Kayıt, firma ve fatura detaylarını burada yönetebilirsiniz." />
        <SetupAlert />
      </div>
    );
  }

  const [companies, receivable] = await Promise.all([companyService.list(), receivableService.getById(id)]);
  const selectedInvoice = receivable.invoices?.find((invoice) => invoice.id === invoiceId) ?? null;

  return (
    <div className="space-y-6">
      <PageHeader title={`${receivable.record_code} Detayı`} description={`${receivable.company_name} için alacak, kalan tutar ve ilgili faturaları yönetin.`} />
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[24px] border border-slate-200/70 bg-white p-5 shadow-sm shadow-slate-200/50"><p className="text-sm text-slate-500">Toplam Tutar</p><p className="mt-3 text-xl font-semibold text-slate-900"><MoneyCell value={Number(receivable.total_amount)} /></p></div>
            <div className="rounded-[24px] border border-slate-200/70 bg-white p-5 shadow-sm shadow-slate-200/50"><p className="text-sm text-slate-500">Kesilen Fatura</p><p className="mt-3 text-xl font-semibold text-slate-900"><MoneyCell value={Number(receivable.total_invoiced)} /></p></div>
            <div className="rounded-[24px] border border-slate-200/70 bg-white p-5 shadow-sm shadow-slate-200/50"><p className="text-sm text-slate-500">Kalan Tutar</p><p className="mt-3 text-xl font-semibold text-slate-900"><MoneyCell value={Number(receivable.remaining_amount)} /></p></div>
            <div className="rounded-[24px] border border-slate-200/70 bg-white p-5 shadow-sm shadow-slate-200/50"><p className="text-sm text-slate-500">Fark</p><p className="mt-3 text-xl font-semibold text-slate-900"><MoneyCell value={Number(receivable.difference)} /></p></div>
          </div>
          <div className="rounded-[28px] border border-slate-200/70 bg-white p-6 shadow-sm shadow-slate-200/50">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Kayıt Bilgileri</h2>
                <p className="mt-1 text-sm text-slate-500">Firma: {receivable.company_name}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge label={receivable.status} tone={getStatusTone(receivable.status)} />
                {Number(receivable.difference) < 0 ? <StatusBadge label="Fatura Kesilmeli" tone={getDifferenceTone(receivable.difference)} /> : null}
                {Number(receivable.difference) > 0 ? <StatusBadge label="Fazla Faturalandırılmış" tone={getDifferenceTone(receivable.difference)} /> : null}
                <DueDateWarningBadge dueDate={receivable.due_date} />
              </div>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div><p className="text-xs uppercase tracking-[0.16em] text-slate-400">Alınan Tarih</p><p className="mt-2 text-sm text-slate-700">{formatDate(receivable.received_date)}</p></div>
              <div><p className="text-xs uppercase tracking-[0.16em] text-slate-400">Vade Tarihi</p><p className="mt-2 text-sm text-slate-700">{formatDate(receivable.due_date, true)}</p></div>
              <div><p className="text-xs uppercase tracking-[0.16em] text-slate-400">Tür</p><p className="mt-2 text-sm capitalize text-slate-700">{receivable.type}</p></div>
              <div><p className="text-xs uppercase tracking-[0.16em] text-slate-400">Resmi Hesap</p><p className="mt-2 text-sm text-slate-700">{receivable.company?.official_account ?? "-"}</p></div>
              <div className="md:col-span-2"><p className="text-xs uppercase tracking-[0.16em] text-slate-400">Not</p><p className="mt-2 text-sm text-slate-700">{receivable.note || "Not bulunmuyor."}</p></div>
            </div>
          </div>
          <div className="rounded-[28px] border border-slate-200/70 bg-white p-6 shadow-sm shadow-slate-200/50">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">İlgili Faturalar</h2>
              {selectedInvoice ? <Link href={`/receivables/${id}`} className="text-sm font-semibold text-slate-600">Düzenlemeyi kapat</Link> : null}
            </div>
            {receivable.invoices?.length ? (
              <div className="mt-4">
                <DataTable>
                  <thead className="bg-slate-50">
                    <tr>
                      <TH>Fatura No</TH>
                      <TH>Tarih</TH>
                      <TH>Tutar</TH>
                      <TH>Açıklama</TH>
                      <TH>İşlemler</TH>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {receivable.invoices.map((invoice) => (
                      <tr key={invoice.id}>
                        <TD className="font-semibold text-slate-900">{invoice.invoice_no}</TD>
                        <TD>{formatDate(invoice.invoice_date)}</TD>
                        <TD><MoneyCell value={Number(invoice.invoice_amount)} /></TD>
                        <TD>{invoice.description || "-"}</TD>
                        <TD>
                          <div className="flex items-center gap-3">
                            <Link href={`/receivables/${id}?invoiceId=${invoice.id}`} className="text-sm font-semibold text-slate-900 underline-offset-4 hover:underline">Düzenle</Link>
                            <form action={deleteInvoiceAction}>
                              <input type="hidden" name="id" value={invoice.id} />
                              <input type="hidden" name="receivableId" value={id} />
                              <button className="text-sm font-semibold text-rose-700 underline-offset-4 hover:underline">Sil</button>
                            </form>
                          </div>
                        </TD>
                      </tr>
                    ))}
                  </tbody>
                </DataTable>
              </div>
            ) : (
              <div className="mt-4"><EmptyState title="Henüz fatura yok" description="Bu kayıt için ilk faturayı sağdaki formdan ekleyebilirsiniz." /></div>
            )}
          </div>
          <ReceivableForm companies={companies} receivable={receivable} />
        </section>
        <aside className="space-y-6">
          <InvoiceForm receivable={receivable} invoice={selectedInvoice} />
        </aside>
      </div>
    </div>
  );
}
