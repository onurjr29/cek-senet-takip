import type { ReceivableStatus, ReceivableType } from "@/types/domain";

export const RECEIVABLE_TYPES: ReceivableType[] = ["çek", "senet", "nakit", "havale"];
export const RECEIVABLE_STATUSES: ReceivableStatus[] = ["Açık", "Kapalı"];

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/receivables", label: "Alacaklar" },
  { href: "/invoices", label: "Faturalar" },
  { href: "/companies", label: "Firmalar" },
];
