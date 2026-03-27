import { DataTable, TD, TH } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterBar } from "@/components/shared/filter-bar";
import { MoneyCell } from "@/components/shared/money-cell";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { SetupAlert } from "@/components/shared/setup-alert";
import { isSupabaseConfigured } from "@/lib/env";
import { formatDate } from "@/lib/utils";
import { companyService } from "@/services/company-service";
import { invoiceService } from "@/services/invoice-service";
import { receivableService } from "@/services/receivable-service";

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const flat = Object.fromEntries(Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));

  if (!isSupabaseConfigured()) {
    return (
      <div className="space-y-6">
        <PageHeader title="Faturalar" description="Fatura kayıtlarını tarih, firma ve alacak bazında filtreleyin." />
        <SetupAlert />
      </div>
    );
  }

  const page = Number(flat.page || 1);
  const [companies, receivables, result] = await Promise.all([
    companyService.list(),
    receivableService.list({ page: 1, pageSize: 200 }),
    invoiceService.list({
      search: flat.search,
      companyId: flat.companyId,
      receivableId: flat.receivableId,
      invoiceNo: flat.invoiceNo,
      dateFrom: flat.dateFrom,
      dateTo: flat.dateTo,
      page,
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Faturalar" description="Kesilen faturaları tek tabloda yönetin ve ilgili alacak kayıtlarına hızla ulaşın." />
      <form className="space-y-4">
        <FilterBar>
          <SearchInput defaultValue={flat.search} placeholder="Fatura numarası ara" />
          <select name="companyId" defaultValue={flat.companyId ?? ""} className="h-11 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400">
            <option value="">Tüm firmalar</option>
            {companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
          </select>
          <select name="receivableId" defaultValue={flat.receivableId ?? ""} className="h-11 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400">
            <option value="">Tüm kayıtlar</option>
            {receivables.data.map((item) => <option key={item.id} value={item.id}>{item.record_code} - {item.company_name}</option>)}
          </select>
          <input type="date" name="dateFrom" defaultValue={flat.dateFrom} className="h-11 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400" />
          <input type="date" name="dateTo" defaultValue={flat.dateTo} className="h-11 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400" />
          <button className="h-11 rounded-full bg-slate-900 px-5 text-sm font-semibold text-white">Filtrele</button>
        </FilterBar>
      </form>
      {result.data.length ? (
        <>
          <DataTable>
            <thead className="bg-slate-50">
              <tr>
                <TH>Fatura No</TH>
                <TH>Firma</TH>
                <TH>Kayıt Kodu</TH>
                <TH>Fatura Tarihi</TH>
                <TH>Fatura Tutarı</TH>
                <TH>Açıklama</TH>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.data.map((invoice) => (
                <tr key={invoice.id}>
                  <TD className="font-semibold text-slate-900">{invoice.invoice_no}</TD>
                  <TD>{invoice.company?.name ?? "-"}</TD>
                  <TD>{invoice.receivable?.record_code ?? "-"}</TD>
                  <TD>{formatDate(invoice.invoice_date)}</TD>
                  <TD><MoneyCell value={Number(invoice.invoice_amount)} /></TD>
                  <TD>{invoice.description || "-"}</TD>
                </tr>
              ))}
            </tbody>
          </DataTable>
          <Pagination page={result.page} pageSize={result.pageSize} total={result.count} searchParams={flat} />
        </>
      ) : (
        <EmptyState title="Fatura bulunamadı" description="Henüz fatura kaydı yok veya filtrelerle eşleşen sonuç bulunmuyor." />
      )}
    </div>
  );
}
