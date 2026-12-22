import type { Dictionary } from "@/lib/i18n";
import type { DealStatus, TaskPriority } from "@/lib/types";
import { Badge, type BadgeTone } from "./Badge";

export const dealStatusDot: Record<DealStatus, string> = {
  new: "bg-[#8fb6cc]",
  in_progress: "bg-[#ecc06a]",
  negotiation: "bg-[#a892d4]",
  completed: "bg-[#8ec65f]",
  cancelled: "bg-[#e48d7f]",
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
