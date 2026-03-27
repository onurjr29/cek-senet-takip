import { upsertInvoiceAction } from "@/app/actions/invoice-actions";
import { SubmitButton } from "@/components/shared/submit-button";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatCurrency } from "@/lib/utils";
import type { Invoice, ReceivableReport } from "@/types/domain";

export function InvoiceForm({ receivable, invoice }: { receivable: ReceivableReport; invoice?: Invoice | null }) {
  const projectedRemaining = Number(receivable.remaining_amount) - Number(invoice?.invoice_amount ?? 0);

  return (
    <form action={upsertInvoiceAction} className="space-y-5 rounded-[24px] border border-slate-200/70 bg-white p-6 shadow-sm shadow-slate-200/50">
      <input type="hidden" name="id" value={invoice?.id ?? ""} />
      <input type="hidden" name="receivableId" value={receivable.id} />
      <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
        <p className="font-semibold text-slate-800">Seçili kayıt: {receivable.record_code}</p>
        <p className="mt-1">Firma: {receivable.company_name}</p>
        <p className="mt-1">Toplam tutar: {formatCurrency(Number(receivable.total_amount))}</p>
        <p className="mt-1">Kalan tutar: {formatCurrency(Number(receivable.remaining_amount))}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <StatusBadge label={receivable.status} tone={receivable.status === "Kapalı" ? "success" : "info"} />
          {projectedRemaining < 0 ? <StatusBadge label="Fazla faturalandırma riski" tone="danger" /> : null}
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Fatura no</label>
          <input name="invoiceNo" required defaultValue={invoice?.invoice_no ?? ""} className="h-11 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Fatura tarihi</label>
          <input type="date" name="invoiceDate" required defaultValue={invoice?.invoice_date ?? ""} className="h-11 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Fatura tutarı</label>
          <input type="number" step="0.01" min="0" name="invoiceAmount" required defaultValue={invoice?.invoice_amount ?? ""} className="h-11 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Açıklama</label>
          <input name="description" defaultValue={invoice?.description ?? ""} className="h-11 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400" />
        </div>
      </div>
      <SubmitButton label={invoice ? "Faturayı güncelle" : "Fatura ekle"} />
    </form>
  );
}
