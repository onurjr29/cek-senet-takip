"use server";

import { redirect } from "next/navigation";
import { withMessage } from "@/app/actions/helpers";
import { receivableSchema } from "@/lib/validations";
import { receivableService } from "@/services/receivable-service";

export async function upsertReceivableAction(formData: FormData) {
  const newCompanyName = String(formData.get("newCompanyName") || "").trim();

  const parsed = receivableSchema.safeParse({
    id: formData.get("id") || undefined,
    companyMode: newCompanyName ? "new" : "existing",
    companyId: formData.get("companyId") || undefined,
    newCompanyName: newCompanyName || undefined,
    newOfficialAccount: formData.get("newOfficialAccount") || undefined,
    receivedDate: formData.get("receivedDate"),
    type: formData.get("type"),
    dueDate: formData.get("dueDate"),
    totalAmount: formData.get("totalAmount"),
    note: formData.get("note") || undefined,
  });

  if (!parsed.success) {
    const backTo = formData.get("id") ? `/receivables/${formData.get("id")}` : "/receivables/new";
    redirect(withMessage(backTo, { error: parsed.error.issues[0]?.message ?? "Form doğrulanamadı." }));
  }

  const receivable = await receivableService.createOrUpdate(parsed.data);
  redirect(withMessage(`/receivables/${receivable.id}`, { success: "Alacak kaydı başarıyla kaydedildi." }));
}
