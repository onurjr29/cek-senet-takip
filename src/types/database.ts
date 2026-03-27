export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action_type: string;
          created_at: string;
          description: string;
          entity_id: string;
          entity_type: string;
          id: string;
          user_id: string;
        };
        Insert: {
          action_type: string;
          created_at?: string;
          description: string;
          entity_id: string;
          entity_type: string;
          id?: string;
          user_id: string;
        };
        Update: {
          action_type?: string;
          created_at?: string;
          description?: string;
          entity_id?: string;
          entity_type?: string;
          id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      companies: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          official_account: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          official_account?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          official_account?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      invoices: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          invoice_amount: number;
          invoice_date: string;
          invoice_no: string;
          receivable_id: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          invoice_amount: number;
          invoice_date: string;
          invoice_no: string;
          receivable_id: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          invoice_amount?: number;
          invoice_date?: string;
          invoice_no?: string;
          receivable_id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      receivables: {
        Row: {
          company_id: string;
          created_at: string;
          due_date: string;
          id: string;
          note: string | null;
          received_date: string;
          record_code: string;
          remaining_amount: number;
          status: "Açık" | "Kapalı";
          total_amount: number;
          type: "çek" | "senet" | "nakit" | "havale";
          updated_at: string;
          user_id: string;
        };
        Insert: {
          company_id: string;
          created_at?: string;
          due_date: string;
          id?: string;
          note?: string | null;
          received_date: string;
          record_code?: string;
          remaining_amount?: number;
          status?: "Açık" | "Kapalı";
          total_amount: number;
          type: "çek" | "senet" | "nakit" | "havale";
          updated_at?: string;
          user_id: string;
        };
        Update: {
          company_id?: string;
          created_at?: string;
          due_date?: string;
          id?: string;
          note?: string | null;
          received_date?: string;
          record_code?: string;
          remaining_amount?: number;
          status?: "Açık" | "Kapalı";
          total_amount?: number;
          type?: "çek" | "senet" | "nakit" | "havale";
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      receivable_reporting: {
        Row: {
          company_id: string;
          company_name: string;
          created_at: string;
          difference: number;
          due_date: string;
          id: string;
          invoice_needed: boolean;
          note: string | null;
          received_date: string;
          record_code: string;
          remaining_amount: number;
          status: "Açık" | "Kapalı";
          total_amount: number;
          total_invoiced: number;
          type: "çek" | "senet" | "nakit" | "havale";
          updated_at: string;
          user_id: string;
        };
        Insert: {
          company_id?: string;
          company_name?: string;
          created_at?: string;
          difference?: number;
          due_date?: string;
          id?: string;
          invoice_needed?: boolean;
          note?: string | null;
          received_date?: string;
          record_code?: string;
          remaining_amount?: number;
          status?: "Açık" | "Kapalı";
          total_amount?: number;
          total_invoiced?: number;
          type?: "çek" | "senet" | "nakit" | "havale";
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          company_id?: string;
          company_name?: string;
          created_at?: string;
          difference?: number;
          due_date?: string;
          id?: string;
          invoice_needed?: boolean;
          note?: string | null;
          received_date?: string;
          record_code?: string;
          remaining_amount?: number;
          status?: "Açık" | "Kapalı";
          total_amount?: number;
          total_invoiced?: number;
          type?: "çek" | "senet" | "nakit" | "havale";
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Functions: {
      sync_receivable_financials: {
        Args: {
          target_receivable_id: string;
        };
        Returns: undefined;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

export type CompanyRow = Database["public"]["Tables"]["companies"]["Row"];
export type ReceivableRow = Database["public"]["Tables"]["receivables"]["Row"];
export type InvoiceRow = Database["public"]["Tables"]["invoices"]["Row"];
export type ActivityLogRow = Database["public"]["Tables"]["activity_logs"]["Row"];
export type ReceivableReportingRow = Database["public"]["Views"]["receivable_reporting"]["Row"];
