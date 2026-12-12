"use client";

import {
  APPLICATION_STATUSES,
  type ApplicationListItem,
  type ApplicationStatus,
} from "@rolecoast/contracts";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useState } from "react";
import { getBrowserApi } from "@/lib/api/browser";
import { apiErrorMessage } from "@/lib/api/errors";
import {
  groupApplicationsByStatus,
  moveApplicationToStatus,
} from "../board-state";
import { BoardColumn } from "./board-column";

export function Board({ initialItems }: { initialItems: ApplicationListItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [error, setError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  );

  async function changeStatus(id: string, status: ApplicationStatus) {
    const current = items.find((item) => item.id === id);

    if (!current || current.status === status) return;

    const previousStatus = current.status;

    setItems((currentItems) =>
      moveApplicationToStatus(currentItems, id, status),
    );
    setPendingIds((pending) => new Set(pending).add(id));
    setError(null);

    try {
      const api = await getBrowserApi();
      const updated = await api.updateApplication(id, { status });

      setItems((currentItems) =>
        currentItems.map((item) =>
          item.id === id
            ? {
                ...item,
                status: updated.status,
                updatedAt: updated.updatedAt,
              }
            : item,
        ),
      );
    } catch (caught) {
      setItems((currentItems) =>
        currentItems.map((item) =>
          item.id === id ? { ...item, status: previousStatus } : item,
        ),
      );
      setError(apiErrorMessage(caught));
    } finally {
      setPendingIds((pending) => {
        const next = new Set(pending);
        next.delete(id);
        return next;
      });
    }
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || typeof over.id !== "string") return;

    const status = over.id as ApplicationStatus;

    if (!APPLICATION_STATUSES.includes(status)) return;

    void changeStatus(String(active.id), status);
  }

  const groups = groupApplicationsByStatus(items);

  return (
    <div className="space-y-4">
      {error ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      <DndContext id="application-board" sensors={sensors} onDragEnd={onDragEnd}>
        <div className="flex gap-3 overflow-x-auto pb-4">
          {APPLICATION_STATUSES.map((status) => (
            <BoardColumn
              key={status}
              status={status}
              items={groups[status]}
              pendingIds={pendingIds}
              onStatusChange={changeStatus}
            />
          ))}
        </div>
      </DndContext>

      <p className="text-xs text-muted-foreground">
        Drag a card by its handle to another column, or use its status menu.
      </p>
    </div>
  );
}
