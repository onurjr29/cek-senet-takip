import { z } from "zod";

export const companySchema = z.object({
  companyId: z.string().optional(),
  name: z.string().min(2, "Firma adı en az 2 karakter olmalı."),
  officialAccount: z.string().optional(),
});

export const receivableSchema = z.object({
  id: z.string().optional(),
  companyMode: z.enum(["existing", "new"]).default("existing"),
  companyId: z.string().optional(),
  newCompanyName: z.string().optional(),
  newOfficialAccount: z.string().optional(),
  receivedDate: z.string().min(1, "Alınan tarih zorunludur."),
  type: z.enum(["çek", "senet", "nakit", "havale"]),
  dueDate: z.string().min(1, "Vade tarihi zorunludur."),
  totalAmount: z.coerce.number().positive("Tutar sıfırdan büyük olmalıdır."),
  note: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.companyMode === "existing" && !data.companyId) {
    ctx.addIssue({ code: "custom", message: "Mevcut bir firma seçin.", path: ["companyId"] });
  }
  if (data.companyMode === "new" && !data.newCompanyName?.trim()) {
    ctx.addIssue({ code: "custom", message: "Yeni firma adı zorunludur.", path: ["newCompanyName"] });
  }
});

export const invoiceSchema = z.object({
  id: z.string().optional(),
  receivableId: z.string().min(1, "Alacak kaydı seçilmelidir."),
  invoiceNo: z.string().min(1, "Fatura numarası zorunludur."),
  invoiceDate: z.string().min(1, "Fatura tarihi zorunludur."),
  invoiceAmount: z.coerce.number().positive("Fatura tutarı sıfırdan büyük olmalıdır."),
  description: z.string().optional(),
});
