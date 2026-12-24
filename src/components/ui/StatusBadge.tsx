import type { Dictionary } from "@/lib/i18n";
import type { DealStatus, TaskPriority } from "@/lib/types";
import { Badge, type BadgeTone } from "./Badge";

export const dealStatusDot: Record<DealStatus, string> = {
  new: "bg-[var(--chart-new)]",
  in_progress: "bg-[var(--chart-progress)]",
  negotiation: "bg-[var(--chart-negotiation)]",
  completed: "bg-[var(--chart-completed)]",
  cancelled: "bg-[var(--chart-cancelled)]",
};

const dealTones: Record<DealStatus, BadgeTone> = {
  new: "info",
  in_progress: "warning",
  negotiation: "purple",
  completed: "success",
  cancelled: "danger",
};

const priorityTones: Record<TaskPriority, BadgeTone> = {
  low: "neutral",
  medium: "info",
  high: "warning",
  urgent: "danger",
};

export function DealStatusBadge({
  status,
  dictionary,
}: {
  status: DealStatus;
  dictionary: Dictionary;
}) {
  return (
    <Badge tone={dealTones[status]} dot>
      {dictionary.dealStatus[status]}
    </Badge>
  );
}

export function PriorityBadge({
  priority,
  dictionary,
}: {
  priority: TaskPriority;
  dictionary: Dictionary;
}) {
  return (
    <Badge tone={priorityTones[priority]} dot>
      {dictionary.priority[priority]}
    </Badge>
  );
}
