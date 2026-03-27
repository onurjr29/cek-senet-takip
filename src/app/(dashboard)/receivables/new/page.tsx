import { CompanyForm } from "@/components/forms/company-form";
import { ReceivableForm } from "@/components/forms/receivable-form";
import { PageHeader } from "@/components/shared/page-header";
import { SetupAlert } from "@/components/shared/setup-alert";
import { isSupabaseConfigured } from "@/lib/env";
import { companyService } from "@/services/company-service";

export default async function NewReceivablePage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="space-y-6">
        <PageHeader title="Yeni Alacak" description="Yeni çek, senet veya ödeme kaydını kolayca ekleyin." />
        <SetupAlert />
      </div>
    );
  }

  const companies = await companyService.list();

  return (
    <div className="space-y-6">
      <PageHeader title="Yeni Alacak" description="Firma seçin, vade ve tutarı girin; kalan bakiye ve durum sistem tarafından otomatik yönetilsin." />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <ReceivableForm companies={companies} />
        <div className="space-y-6">
          <CompanyForm />
          <div className="rounded-[24px] border border-slate-200/70 bg-white p-5 text-sm text-slate-600 shadow-sm shadow-slate-200/50">
            <p className="font-semibold text-slate-900">Hızlı kullanım notu</p>
            <p className="mt-2">Alacak kaydını oluşturduktan sonra detay sayfasında birden fazla fatura ekleyebilir, kalan bakiyeyi otomatik takip edebilirsiniz.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
