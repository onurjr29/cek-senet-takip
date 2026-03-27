"use server";

import { redirect } from "next/navigation";
import { withMessage } from "@/app/actions/helpers";
import { invoiceSchema } from "@/lib/validations";
import { invoiceService } from "@/services/invoice-service";

export async function upsertInvoiceAction(formData: FormData) {
  const parsed = invoiceSchema.safeParse({
    id: formData.get("id") || undefined,
    receivableId: formData.get("receivableId"),
    invoiceNo: formData.get("invoiceNo"),
    invoiceDate: formData.get("invoiceDate"),
    invoiceAmount: formData.get("invoiceAmount"),
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    redirect(
      withMessage(`/receivables/${formData.get("receivableId")}`, {
        error: parsed.error.issues[0]?.message ?? "Form doğrulanamadı.",
      }),
    );
  }

  const invoice = await invoiceService.upsert(parsed.data);
  redirect(withMessage(`/receivables/${invoice.receivable_id}`, { success: "Fatura başarıyla kaydedildi." }));
}

export async function deleteInvoiceAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  const receivableId = String(formData.get("receivableId") || "");
  if (!id || !receivableId) {
    redirect(withMessage(`/receivables/${receivableId}`, { error: "Silinecek fatura bulunamadı." }));
  }

  await invoiceService.remove(id);
  redirect(withMessage(`/receivables/${receivableId}`, { success: "Fatura başarıyla silindi." }));
}
