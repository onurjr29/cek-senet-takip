import { dueDateLabel, getDueDateTone } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/status-badge";

export function DueDateWarningBadge({ dueDate }: { dueDate: string }) {
  const tone = getDueDateTone(dueDate);
  const label = tone === "danger" ? `Kritik: ${dueDateLabel(dueDate)}` : tone === "warning" ? `Yaklaşıyor: ${dueDateLabel(dueDate)}` : `Vade: ${dueDateLabel(dueDate)}`;
  return <StatusBadge label={label} tone={tone} />;
}
