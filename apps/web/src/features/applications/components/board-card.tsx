"use client";

import {
  APPLICATION_STATUSES,
  type ApplicationListItem,
  type ApplicationStatus,
} from "@rolecoast/contracts";
import { useDraggable } from "@dnd-kit/core";
import { GripVertical } from "lucide-react";
import Link from "next/link";
import { Select } from "@/components/ui/select";
import { cn } from "cn";
import {
  formatDate,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "../status";

interface BoardCardProps {
  item: ApplicationListItem;
  pending: boolean;
  onStatusChange: (id: string, status: ApplicationStatus) => void;
}

export function BoardCard({ item, pending, onStatusChange }: BoardCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: item.id,
      data: { status: item.status },
      disabled: pending,
    });

  return (
    <li
      ref={setNodeRef}
      aria-busy={pending}
      style={
        transform
          ? {
              transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
            }
          : undefined
      }
      className={cn(
        "relative rounded-lg border border-border bg-card p-3 shadow-sm",
        isDragging && "z-10",
        pending && "opacity-60",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <Link
            href={`/applications/${item.id}`}
            className="block truncate font-medium hover:underline"
          >
            {item.company}
          </Link>
          <p className="truncate text-sm text-muted-foreground">
            {item.title}
          </p>
        </div>
        <button
          type="button"
          aria-label={`Drag ${item.company} to another status`}
          className="cursor-grab touch-none rounded-md p-1 text-muted-foreground hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical aria-hidden="true" className="size-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {item.priority ? PRIORITY_LABELS[item.priority] : "No priority"}
        </span>
        <span className="tabular-nums">{formatDate(item.appliedAt)}</span>
      </div>

      <Select
        aria-label={`Status for ${item.company}`}
        className="mt-3 h-7 text-xs"
        value={item.status}
        disabled={pending}
        onChange={(event) =>
          onStatusChange(item.id, event.target.value as ApplicationStatus)
        }
      >
        {APPLICATION_STATUSES.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </Select>
    </li>
  );
}
