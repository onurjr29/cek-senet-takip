import { upsertCompanyAction } from "@/app/actions/company-actions";
import { SubmitButton } from "@/components/shared/submit-button";
import type { Company } from "@/types/domain";

export function CompanyForm({ company }: { company?: Company | null }) {
  return (
    <form action={upsertCompanyAction} className="space-y-4 rounded-[24px] border border-slate-200/70 bg-white p-5 shadow-sm shadow-slate-200/50">
      <input type="hidden" name="companyId" value={company?.id ?? ""} />
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Firma adı</label>
        <input name="name" required defaultValue={company?.name ?? ""} className="h-11 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400" />
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Resmi hesap</label>
        <input name="officialAccount" defaultValue={company?.official_account ?? ""} className="h-11 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400" />
      </div>
      <SubmitButton label={company ? "Firmayı güncelle" : "Firma ekle"} />
    </form>
  );
}
