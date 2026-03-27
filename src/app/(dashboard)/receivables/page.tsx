import Link from "next/link";
import { DataTable, TD, TH } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { FilterBar } from "@/components/shared/filter-bar";
import { MoneyCell } from "@/components/shared/money-cell";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { SetupAlert } from "@/components/shared/setup-alert";
import { StatusBadge } from "@/components/shared/status-badge";
import { RECEIVABLE_STATUSES, RECEIVABLE_TYPES } from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/env";
import { formatDate, getDifferenceTone, getStatusTone } from "@/lib/utils";
import { companyService } from "@/services/company-service";
import { receivableService } from "@/services/receivable-service";

export default async function ReceivablesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const flat = Object.fromEntries(Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));

  if (!isSupabaseConfigured()) {
    return (
      <div className="space-y-6">
        <PageHeader title="Alacaklar" description="Tüm alacak kayıtları, durumlar ve kalan bakiyeler burada listelenir." action={{ href: "/receivables/new", label: "Yeni alacak" }} />
        <SetupAlert />
      </div>
    );
  }

  const page = Number(flat.page || 1);
  const [companies, result] = await Promise.all([
    companyService.list(),
    receivableService.list({
      search: flat.search,
      status: flat.status,
      companyId: flat.companyId,
      type: flat.type,
      dueDateFrom: flat.dueDateFrom,
      dueDateTo: flat.dueDateTo,
      sort: flat.sort,
      page,
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Alacaklar" description="Firma, vade, tür ve durum bazında kayıtları filtreleyin; kalan bakiyeyi anında görün." action={{ href: "/receivables/new", label: "Yeni alacak" }} />
      <form className="space-y-4">
        <FilterBar>
          <SearchInput defaultValue={flat.search} placeholder="Kayıt kodu veya firma ara" />
          <select name="status" defaultValue={flat.status ?? ""} className="h-11 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400">
            <option value="">Tüm durumlar</option>
            {RECEIVABLE_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
          <select name="companyId" defaultValue={flat.companyId ?? ""} className="h-11 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400">
            <option value="">Tüm firmalar</option>
            {companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
          </select>
          <select name="type" defaultValue={flat.type ?? ""} className="h-11 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400">
            <option value="">Tüm türler</option>
            {RECEIVABLE_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
          <select name="sort" defaultValue={flat.sort ?? "due_asc"} className="h-11 rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400">
            <option value="due_asc">Vade artan</option>
            <option value="due_desc">Vade azalan</option>
            <option value="amount_desc">Tutar çoktan aza</option>
            <option value="amount_asc">Tutar azdan çoğa</option>
            <option value="company">Firma adına göre</option>
          </select>
          <button className="h-11 rounded-full bg-slate-900 px-5 text-sm font-semibold text-white">Filtrele</button>
        </FilterBar>
      </form>
      {result.data.length ? (
        <>
          <DataTable>
            <thead className="bg-slate-50">
              <tr>
                <TH>Kayıt Kodu</TH>
                <TH>Firma</TH>
                <TH>Alınan Tarih</TH>
                <TH>Vade Tarihi</TH>
                <TH>Tür</TH>
                <TH>Tutar</TH>
                <TH>Kesilen Fatura</TH>
                <TH>Kalan</TH>
                <TH>Durum</TH>
                <TH>İşlemler</TH>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.data.map((item) => (
                <tr key={item.id}>
                  <TD className="font-semibold text-slate-900">{item.record_code}</TD>
                  <TD>{item.company_name}</TD>
                  <TD>{formatDate(item.received_date)}</TD>
                  <TD>{formatDate(item.due_date)}</TD>
                  <TD className="capitalize">{item.type}</TD>
                  <TD><MoneyCell value={Number(item.total_amount)} /></TD>
                  <TD><MoneyCell value={Number(item.total_invoiced)} /></TD>
                  <TD><MoneyCell value={Number(item.remaining_amount)} className="text-slate-900" /></TD>
                  <TD>
                    <div className="flex flex-wrap gap-2">
                      <StatusBadge label={item.status} tone={getStatusTone(item.status)} />
                      {Number(item.difference) < 0 ? <StatusBadge label="Fatura Kesilmeli" tone={getDifferenceTone(item.difference)} /> : null}
                      {Number(item.difference) > 0 ? <StatusBadge label="Fazla Faturalandırılmış" tone={getDifferenceTone(item.difference)} /> : null}
                    </div>
                  </TD>
                  <TD>
                    <Link href={`/receivables/${item.id}`} className="text-sm font-semibold text-slate-900 underline-offset-4 hover:underline">Detay</Link>
                  </TD>
                </tr>
              ))}
            </tbody>
          </DataTable>
          <Pagination page={result.page} pageSize={result.pageSize} total={result.count} searchParams={flat} />
        </>
      ) : (
        <EmptyState title="Kayıt bulunamadı" description="Filtreleri temizleyin veya yeni bir alacak kaydı ekleyin." />
      )}
    </div>
  );
}
