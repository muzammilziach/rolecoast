import type { StatusEvent } from "@rolecoast/contracts";
import { formatDateTime, STATUS_LABELS } from "../status";
import { StatusBadge } from "./status-badge";

export function StatusTimeline({ events }: { events: StatusEvent[] }) {
  if (events.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No status changes yet.</p>
    );
  }

  return (
    <ol aria-label="Status timeline" className="space-y-4">
      {events.map((event) => (
        <li key={event.id} className="relative border-l border-border pl-4">
          <span
            aria-hidden="true"
            className="absolute -left-1 top-1.5 size-2 rounded-full bg-border"
          />
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={event.toStatus} />
            <span className="text-sm text-muted-foreground">
              {event.fromStatus
                ? `Changed from ${STATUS_LABELS[event.fromStatus]} to ${
                    STATUS_LABELS[event.toStatus]
                  }`
                : `Added as ${STATUS_LABELS[event.toStatus]}`}
            </span>
          </div>
          <time
            dateTime={event.changedAt}
            className="mt-1 block text-xs tabular-nums text-muted-foreground"
          >
            {formatDateTime(event.changedAt)}
          </time>
        </li>
      ))}
    </ol>
  );
}
