import { requireSupabase, requireUser } from "@/services/base-service";
import { activityLogService } from "@/services/activity-log-service";
import { companyService } from "@/services/company-service";
import type { ReceivableReport, ReceivableStatus, ReceivableType } from "@/types/domain";

type ReceivableFilters = {
  search?: string;
  status?: string;
  companyId?: string;
  type?: string;
  dueDateFrom?: string;
  dueDateTo?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
};

function buildOrder(sort?: string) {
  switch (sort) {
    case "amount_desc":
      return { column: "total_amount", ascending: false } as const;
    case "amount_asc":
      return { column: "total_amount", ascending: true } as const;
    case "company":
      return { column: "company_name", ascending: true } as const;
    case "due_desc":
      return { column: "due_date", ascending: false } as const;
    default:
      return { column: "due_date", ascending: true } as const;
  }
}

export const receivableService = {
  async list(filters: ReceivableFilters = {}) {
    const supabase = await requireSupabase();
    const page = filters.page ?? 1;
    const pageSize = filters.pageSize ?? 10;
    const order = buildOrder(filters.sort);

    let query = supabase
      .from("receivable_reporting")
      .select("*", { count: "exact" })
      .order(order.column, { ascending: order.ascending })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (filters.search) {
      query = query.or(`record_code.ilike.%${filters.search}%,company_name.ilike.%${filters.search}%`);
    }
    if (filters.status) query = query.eq("status", filters.status as ReceivableStatus);
    if (filters.companyId) query = query.eq("company_id", filters.companyId);
    if (filters.type) query = query.eq("type", filters.type as ReceivableType);
    if (filters.dueDateFrom) query = query.gte("due_date", filters.dueDateFrom);
    if (filters.dueDateTo) query = query.lte("due_date", filters.dueDateTo);

    const { data, count, error } = await query;
    if (error) throw error;
    return { data: (data ?? []) as ReceivableReport[], count: count ?? 0, page, pageSize };
  },

  async getById(id: string) {
    const supabase = await requireSupabase();
    const [{ data: report, error: reportError }, { data: invoices, error: invoicesError }] = await Promise.all([
      supabase.from("receivable_reporting").select("*").eq("id", id).single(),
      supabase.from("invoices").select("*").eq("receivable_id", id).order("invoice_date", { ascending: false }),
    ]);

    if (reportError) throw reportError;
    if (invoicesError) throw invoicesError;

    const { data: company, error: companyError } = await supabase
      .from("companies")
      .select("*")
      .eq("id", report.company_id)
      .single();

    if (companyError) throw companyError;

    return {
      ...(report as ReceivableReport),
      company,
      invoices: invoices ?? [],
    };
  },

  async createOrUpdate(input: {
    id?: string;
    companyMode: "existing" | "new";
    companyId?: string;
    newCompanyName?: string;
    newOfficialAccount?: string;
    receivedDate: string;
    dueDate: string;
    type: "çek" | "senet" | "nakit" | "havale";
    totalAmount: number;
    note?: string;
  }) {
    const [supabase, user] = await Promise.all([requireSupabase(), requireUser()]);
    let companyId = input.companyId;

    if (input.companyMode === "new") {
      const company = await companyService.upsert({
        name: input.newCompanyName!,
        officialAccount: input.newOfficialAccount,
      });
      companyId = company.id;
    }

    if (!companyId) throw new Error("Firma seçimi zorunludur.");

    if (input.id) {
      const { data, error } = await supabase
        .from("receivables")
        .update({
          company_id: companyId,
          received_date: input.receivedDate,
          due_date: input.dueDate,
          type: input.type,
          total_amount: input.totalAmount,
          note: input.note || null,
        })
        .eq("id", input.id)
        .select()
        .single();

      if (error) throw error;
      await supabase.rpc("sync_receivable_financials", { target_receivable_id: data.id });

      await activityLogService.create({
        action_type: "update",
        entity_type: "receivable",
        entity_id: data.id,
        description: `${data.record_code} kodlu alacak kaydı güncellendi.`,
      });

      return data;
    }

    const { data, error } = await supabase
      .from("receivables")
      .insert({
        user_id: user.id,
        company_id: companyId,
        received_date: input.receivedDate,
        due_date: input.dueDate,
        type: input.type,
        total_amount: input.totalAmount,
        note: input.note || null,
      })
      .select()
      .single();

    if (error) throw error;

    await activityLogService.create({
      action_type: "create",
      entity_type: "receivable",
      entity_id: data.id,
      description: `${data.record_code} kodlu alacak kaydı oluşturuldu.`,
    });

    return data;
  },
};
