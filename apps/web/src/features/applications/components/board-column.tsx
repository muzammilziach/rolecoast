"use client";

import { useDroppable } from "@dnd-kit/core";
import type {
  ApplicationListItem,
  ApplicationStatus,
} from "@rolecoast/contracts";
import { cn } from "cn";
import { STATUS_LABELS } from "../status";
import { BoardCard } from "./board-card";
import { StatusBadge } from "./status-badge";

interface BoardColumnProps {
  status: ApplicationStatus;
  items: ApplicationListItem[];
  pendingIds: ReadonlySet<string>;
  onStatusChange: (id: string, status: ApplicationStatus) => void;
}

export function BoardColumn({
  status,
  items,
  pendingIds,
  onStatusChange,
}: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: { status },
  });

  return (
    <section
      ref={setNodeRef}
      aria-label={STATUS_LABELS[status]}
      className={cn(
        "flex w-64 shrink-0 flex-col rounded-lg border border-border bg-muted/40",
        isOver && "border-primary bg-primary/5",
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border p-3">
        <StatusBadge status={status} />
        <span className="text-xs tabular-nums text-muted-foreground">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="p-4 text-center text-xs text-muted-foreground">
          No applications
        </p>
      ) : (
        <ul className="flex flex-col gap-2 p-2">
          {items.map((item) => (
            <BoardCard
              key={item.id}
              item={item}
              pending={pendingIds.has(item.id)}
              onStatusChange={onStatusChange}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
