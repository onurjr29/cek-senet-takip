import { requireSupabase, requireUser } from "@/services/base-service";
import { activityLogService } from "@/services/activity-log-service";
import type { CompanyRow, InvoiceRow, ReceivableRow } from "@/types/database";

type InvoiceFilters = {
  search?: string;
  companyId?: string;
  receivableId?: string;
  invoiceNo?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
};

export const invoiceService = {
  async list(filters: InvoiceFilters = {}) {
    const supabase = await requireSupabase();
    const page = filters.page ?? 1;
    const pageSize = filters.pageSize ?? 10;

    let query = supabase
      .from("invoices")
      .select("*", { count: "exact" })
      .order("invoice_date", { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (filters.search) query = query.ilike("invoice_no", `%${filters.search}%`);
    if (filters.invoiceNo) query = query.ilike("invoice_no", `%${filters.invoiceNo}%`);
    if (filters.receivableId) query = query.eq("receivable_id", filters.receivableId);
    if (filters.dateFrom) query = query.gte("invoice_date", filters.dateFrom);
    if (filters.dateTo) query = query.lte("invoice_date", filters.dateTo);

    const { data, count, error } = await query;
    if (error) throw error;

    const invoices = (data ?? []) as InvoiceRow[];
    const receivableIds = [...new Set(invoices.map((item) => item.receivable_id))];
    const { data: receivablesData, error: receivablesError } = await supabase
      .from("receivables")
      .select("id, record_code, company_id")
      .in("id", receivableIds);

    if (receivablesError) throw receivablesError;

    const receivables = (receivablesData ?? []) as Pick<ReceivableRow, "id" | "record_code" | "company_id">[];
    const companyIds = [...new Set(receivables.map((item) => item.company_id))];
    const { data: companiesData, error: companiesError } = await supabase
      .from("companies")
      .select("id, name")
      .in("id", companyIds);

    if (companiesError) throw companiesError;

    const companies = (companiesData ?? []) as Pick<CompanyRow, "id" | "name">[];
    const receivableMap = new Map(receivables.map((item) => [item.id, item]));
    const companyMap = new Map(companies.map((item) => [item.id, item]));

    const normalized = invoices
      .map((item) => {
        const receivable = receivableMap.get(item.receivable_id) ?? null;
        return {
          ...item,
          receivable,
          company: receivable ? companyMap.get(receivable.company_id) ?? null : null,
        };
      })
      .filter((item) => !filters.companyId || item.company?.id === filters.companyId);

    return { data: normalized, count: count ?? 0, page, pageSize };
  },

  async upsert(input: {
    id?: string;
    receivableId: string;
    invoiceNo: string;
    invoiceDate: string;
    invoiceAmount: number;
    description?: string;
  }) {
    const [supabase, user] = await Promise.all([requireSupabase(), requireUser()]);

    if (input.id) {
      const { data, error } = await supabase
        .from("invoices")
        .update({
          receivable_id: input.receivableId,
          invoice_no: input.invoiceNo,
          invoice_date: input.invoiceDate,
          invoice_amount: input.invoiceAmount,
          description: input.description || null,
        })
        .eq("id", input.id)
        .select()
        .single();

      if (error) throw error;

      await activityLogService.create({
        action_type: "update",
        entity_type: "invoice",
        entity_id: data.id,
        description: `${data.invoice_no} numaralı fatura güncellendi.`,
      });

      return data;
    }

    const { data, error } = await supabase
      .from("invoices")
      .insert({
        user_id: user.id,
        receivable_id: input.receivableId,
        invoice_no: input.invoiceNo,
        invoice_date: input.invoiceDate,
        invoice_amount: input.invoiceAmount,
        description: input.description || null,
      })
      .select()
      .single();

    if (error) throw error;

    await activityLogService.create({
      action_type: "create",
      entity_type: "invoice",
      entity_id: data.id,
      description: `${data.invoice_no} numaralı fatura eklendi.`,
    });

    return data;
  },

  async remove(id: string) {
    const supabase = await requireSupabase();

    const { data, error } = await supabase.from("invoices").delete().eq("id", id).select().single();
    if (error) throw error;

    await activityLogService.create({
      action_type: "delete",
      entity_type: "invoice",
      entity_id: data.id,
      description: `${data.invoice_no} numaralı fatura silindi.`,
    });
  },
};
