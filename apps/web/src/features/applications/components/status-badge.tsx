import type { ApplicationStatus } from "@rolecoast/contracts";
import { Badge } from "@/components/ui/badge";
import { cn } from "cn";
import {
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
} from "../status";

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn(STATUS_BADGE_CLASSES[status])}
    >
      {STATUS_LABELS[status]}
    </Badge>
  );
}
