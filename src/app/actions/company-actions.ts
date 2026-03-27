"use server";

import { redirect } from "next/navigation";
import { withMessage } from "@/app/actions/helpers";
import { companySchema } from "@/lib/validations";
import { companyService } from "@/services/company-service";

export async function upsertCompanyAction(formData: FormData) {
  const parsed = companySchema.safeParse({
    companyId: formData.get("companyId") || undefined,
    name: formData.get("name"),
    officialAccount: formData.get("officialAccount") || undefined,
  });

  if (!parsed.success) {
    redirect(withMessage("/companies", { error: parsed.error.issues[0]?.message ?? "Form doğrulanamadı." }));
  }

  await companyService.upsert({
    id: parsed.data.companyId,
    name: parsed.data.name,
    officialAccount: parsed.data.officialAccount,
  });

  redirect(withMessage("/companies", { success: "Firma kaydı başarıyla kaydedildi." }));
}
