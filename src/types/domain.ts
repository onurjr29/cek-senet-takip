import type {
  ActivityLogRow,
  CompanyRow,
  InvoiceRow,
  ReceivableReportingRow,
  ReceivableRow,
} from "@/types/database";

export type AppUser = {
  id: string;
  email: string | null;
};

export type Company = CompanyRow;
export type Invoice = InvoiceRow;
export type ActivityLog = ActivityLogRow;

export type ReceivableType = ReceivableRow["type"];
export type ReceivableStatus = ReceivableRow["status"];

export type ReceivableReport = ReceivableReportingRow & {
  company?: CompanyRow | null;
  invoices?: InvoiceRow[];
};

export type DashboardStats = {
  totalReceivableAmount: number;
  totalRemainingAmount: number;
  totalInvoicedAmount: number;
  openReceivableCount: number;
  closedReceivableCount: number;
  overdueReceivableCount: number;
  invoiceNeededCount: number;
  invoiceNeededAmount: number;
};

export type DashboardData = {
  stats: DashboardStats;
  upcomingDueDates: ReceivableReport[];
  invoiceNeededRecords: ReceivableReport[];
  recentInvoices: (InvoiceRow & {
    receivable: Pick<ReceivableRow, "id" | "record_code"> | null;
    company: Pick<CompanyRow, "id" | "name"> | null;
  })[];
  recentReceivables: ReceivableReport[];
  recentActivities: ActivityLogRow[];
  topCompanies: {
    companyId: string;
    companyName: string;
    totalAmount: number;
  }[];
};

export type SelectOption = {
  label: string;
  value: string;
};
