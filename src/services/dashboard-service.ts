import { activityLogService } from "@/services/activity-log-service";
import { requireSupabase } from "@/services/base-service";
import type { DashboardData, ReceivableReport } from "@/types/domain";
import type { CompanyRow, InvoiceRow, ReceivableRow } from "@/types/database";

export const dashboardService = {
  async getData(): Promise<DashboardData> {
    const supabase = await requireSupabase();
    const [
      { data: reports, error: reportsError },
      { data: invoicesData, error: invoicesError },
      { data: topCompaniesRaw, error: topCompaniesError },
    ] = await Promise.all([
      supabase.from("receivable_reporting").select("*").order("due_date", { ascending: true }),
      supabase.from("invoices").select("*").order("created_at", { ascending: false }).limit(8),
      supabase.from("receivable_reporting").select("company_id, company_name, total_amount"),
    ]);

    if (reportsError) throw reportsError;
    if (invoicesError) throw invoicesError;
    if (topCompaniesError) throw topCompaniesError;

    const reportRows = (reports ?? []) as ReceivableReport[];
    const invoices = (invoicesData ?? []) as InvoiceRow[];
    const totalReceivableAmount = reportRows.reduce((sum, item) => sum + Number(item.total_amount), 0);
    const totalRemainingAmount = reportRows.reduce((sum, item) => sum + Number(item.remaining_amount), 0);
    const totalInvoicedAmount = reportRows.reduce((sum, item) => sum + Number(item.total_invoiced), 0);
    const openReceivableCount = reportRows.filter((item) => item.status === "Açık").length;
    const closedReceivableCount = reportRows.filter((item) => item.status === "Kapalı").length;
    const overdueReceivableCount = reportRows.filter(
      (item) => item.status === "Açık" && new Date(item.due_date) < new Date(),
    ).length;
    const invoiceNeededRows = reportRows.filter((item) => item.invoice_needed);
    const invoiceNeededAmount = invoiceNeededRows.reduce((sum, item) => sum + Math.abs(Number(item.difference)), 0);

    const groupedCompanies = new Map<string, { companyId: string; companyName: string; totalAmount: number }>();
    (topCompaniesRaw ?? []).forEach((row) => {
      const prev = groupedCompanies.get(row.company_id) ?? {
        companyId: row.company_id,
        companyName: row.company_name,
        totalAmount: 0,
      };
      prev.totalAmount += Number(row.total_amount);
      groupedCompanies.set(row.company_id, prev);
    });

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

    return {
      stats: {
        totalReceivableAmount,
        totalRemainingAmount,
        totalInvoicedAmount,
        openReceivableCount,
        closedReceivableCount,
        overdueReceivableCount,
        invoiceNeededCount: invoiceNeededRows.length,
        invoiceNeededAmount,
      },
      upcomingDueDates: reportRows.filter((item) => item.status === "Açık").slice(0, 10),
      invoiceNeededRecords: invoiceNeededRows.sort((a, b) => a.difference - b.difference).slice(0, 10),
      recentInvoices: invoices.map((item) => {
        const receivable = receivableMap.get(item.receivable_id) ?? null;
        return {
        ...item,
          receivable: receivable ? { id: receivable.id, record_code: receivable.record_code } : null,
          company: receivable ? companyMap.get(receivable.company_id) ?? null : null,
        };
      }),
      recentReceivables: reportRows.slice(0, 8),
      recentActivities: await activityLogService.listRecent(8),
      topCompanies: [...groupedCompanies.values()].sort((a, b) => b.totalAmount - a.totalAmount).slice(0, 5),
    };
  },
};
