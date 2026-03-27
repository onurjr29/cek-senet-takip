import { clsx, type ClassValue } from "clsx";
import { format, formatDistanceToNowStrict, isAfter, isBefore, parseISO, startOfDay } from "date-fns";
import { tr } from "date-fns/locale";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 2,
  }).format(amount || 0);
}

export function formatDate(date: string | null | undefined, withWeekday = false) {
  if (!date) return "-";
  return format(parseISO(date), withWeekday ? "dd MMMM yyyy, EEEE" : "dd.MM.yyyy", {
    locale: tr,
  });
}

export function getDifferenceTone(difference: number) {
  if (difference > 0) return "danger";
  if (difference < 0) return "warning";
  return "success";
}

export function getDueDateTone(dueDate: string) {
  const today = startOfDay(new Date());
  const due = startOfDay(parseISO(dueDate));

  if (isBefore(due, today)) return "danger";

  const threeDays = new Date(today);
  threeDays.setDate(threeDays.getDate() + 3);

  const sevenDays = new Date(today);
  sevenDays.setDate(sevenDays.getDate() + 7);

  if (!isAfter(due, threeDays)) return "danger";
  if (!isAfter(due, sevenDays)) return "warning";
  return "neutral";
}

export function dueDateLabel(dueDate: string) {
  return formatDistanceToNowStrict(parseISO(dueDate), {
    addSuffix: true,
    locale: tr,
  });
}

export function getReceivableFlags(difference: number) {
  return {
    invoiceNeeded: difference < 0,
    overInvoiced: difference > 0,
  };
}

export function getStatusTone(status: string) {
  return status === "Kapalı" ? "success" : "info";
}
