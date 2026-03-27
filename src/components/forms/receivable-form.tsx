import { upsertReceivableAction } from "@/app/actions/receivable-actions";
import { RECEIVABLE_TYPES } from "@/lib/constants";
import { SubmitButton } from "@/components/shared/submit-button";
import type { Company, ReceivableReport } from "@/types/domain";

export function ReceivableForm({ companies, receivable }: { companies: Company[]; receivable?: ReceivableReport | null }) {
  return (
    <form action={upsertReceivableAction} className="space-y-5 rounded-[24px] border border-slate-200/70 bg-white p-6 shadow-sm shadow-slate-200/50">
      <input type="hidden" name="id" value={receivable?.id ?? ""} />
      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Mevcut firma</label>
          <select name="companyId" defaultValue={receivable?.company_id ?? ""} className="h-11 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400">
            <option value="">Firma seçin</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
          <input type="hidden" name="companyMode" value="existing" />
        </div>
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-800">Yeni firma eklemek isterseniz</p>
          <p className="mt-1 text-xs text-slate-500">Var olan firma seçmek istemiyorsanız aşağıdaki alanları doldurun.</p>
          <div className="mt-3 grid gap-3">
            <input name="newCompanyName" placeholder="Yeni firma adı" className="h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-slate-400" />
            <input name="newOfficialAccount" placeholder="Resmi hesap" className="h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-slate-400" />
          </div>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Alınan tarih</label>
          <input type="date" name="receivedDate" required defaultValue={receivable?.received_date ?? ""} className="h-11 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Tür</label>
          <select name="type" defaultValue={receivable?.type ?? RECEIVABLE_TYPES[0]} className="h-11 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400">
            {RECEIVABLE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Vade tarihi</label>
          <input type="date" name="dueDate" required defaultValue={receivable?.due_date ?? ""} className="h-11 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Tutar</label>
          <input type="number" step="0.01" min="0" name="totalAmount" required defaultValue={receivable?.total_amount ?? ""} className="h-11 w-full rounded-2xl border border-slate-200 px-4 text-sm outline-none focus:border-slate-400" />
        </div>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">Not</label>
        <textarea name="note" defaultValue={receivable?.note ?? ""} rows={4} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-slate-400" />
      </div>
      <SubmitButton label={receivable ? "Alacak kaydını güncelle" : "Alacak kaydını oluştur"} />
    </form>
  );
}
