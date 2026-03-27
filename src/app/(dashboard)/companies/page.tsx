import Link from "next/link";
import { CompanyForm } from "@/components/forms/company-form";
import { DataTable, TD, TH } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { SetupAlert } from "@/components/shared/setup-alert";
import { isSupabaseConfigured } from "@/lib/env";
import { companyService } from "@/services/company-service";
import { receivableService } from "@/services/receivable-service";

export default async function CompaniesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const flat = Object.fromEntries(Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));

  if (!isSupabaseConfigured()) {
    return (
      <div className="space-y-6">
        <PageHeader title="Firmalar" description="Firma kartları ve ilişkili kayıtları burada yönetin." />
        <SetupAlert />
      </div>
    );
  }

  const companies = await companyService.list(flat.search);
  const selectedCompany = flat.companyId ? companies.find((item) => item.id === flat.companyId) ?? (await companyService.getById(flat.companyId)) : null;
  const relatedReceivables = selectedCompany ? await receivableService.list({ companyId: selectedCompany.id, page: 1, pageSize: 8 }) : null;

  return (
    <div className="space-y-6">
      <PageHeader title="Firmalar" description="Firma listesini yönetin, resmi hesap bilgilerini güncelleyin ve ilgili alacakları izleyin." />
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-4">
          <CompanyForm company={selectedCompany} />
          <form>
            <SearchInput defaultValue={flat.search} placeholder="Firma adı ara" />
          </form>
        </div>
        <div className="space-y-6">
          {companies.length ? (
            <DataTable>
              <thead className="bg-slate-50">
                <tr>
                  <TH>Firma</TH>
                  <TH>Resmi Hesap</TH>
                  <TH>İşlemler</TH>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companies.map((company) => (
                  <tr key={company.id}>
                    <TD className="font-semibold text-slate-900">{company.name}</TD>
                    <TD>{company.official_account || "-"}</TD>
                    <TD>
                      <Link href={`/companies?companyId=${company.id}`} className="text-sm font-semibold text-slate-900 underline-offset-4 hover:underline">Düzenle</Link>
                    </TD>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          ) : (
            <EmptyState title="Firma bulunamadı" description="İlk firmayı soldaki formdan ekleyebilirsiniz." />
          )}
          {selectedCompany && relatedReceivables ? (
            <div className="rounded-[28px] border border-slate-200/70 bg-white p-6 shadow-sm shadow-slate-200/50">
              <h2 className="text-lg font-semibold text-slate-900">{selectedCompany.name} ilişkili kayıtlar</h2>
              <div className="mt-4 space-y-3">
                {relatedReceivables.data.length ? relatedReceivables.data.map((item) => (
                  <Link key={item.id} href={`/receivables/${item.id}`} className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 transition hover:border-slate-400">
                    <div>
                      <p className="font-semibold text-slate-900">{item.record_code}</p>
                      <p className="text-sm text-slate-500">{item.type} • {item.status}</p>
                    </div>
                    <p className="text-sm font-medium text-slate-700">{item.total_amount.toLocaleString("tr-TR")} TL</p>
                  </Link>
                )) : <EmptyState title="İlgili kayıt yok" description="Bu firmaya bağlı alacak kaydı henüz oluşturulmamış." />}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
