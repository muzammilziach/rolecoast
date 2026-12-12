import type { ApplicationListItem } from "@rolecoast/contracts";
import { describe, expect, it } from "vitest";
import {
  groupApplicationsByStatus,
  moveApplicationToStatus,
} from "./board-state";

function item(
  id: string,
  status: ApplicationListItem["status"],
  company = "Acme",
): ApplicationListItem {
  return {
    id,
    company,
    title: "Engineer",
    jobUrl: null,
    location: null,
    workMode: null,
    source: null,
    status,
    priority: null,
    salaryMin: null,
    salaryMax: null,
    currency: "EUR",
    appliedAt: null,
    deadlineAt: null,
    archivedAt: null,
    createdAt: "2026-12-11T00:00:00.000Z",
    updatedAt: "2026-12-11T00:00:00.000Z",
  };
}

describe("groupApplicationsByStatus", () => {
  it("creates a group for every status and keeps item order", () => {
    const groups = groupApplicationsByStatus([
      item("a", "applied", "Alpha"),
      item("b", "wishlist", "Beta"),
      item("c", "applied", "Gamma"),
    ]);

    expect(groups.applied.map((entry) => entry.id)).toEqual(["a", "c"]);
    expect(groups.wishlist.map((entry) => entry.id)).toEqual(["b"]);
    expect(groups.rejected).toEqual([]);
  });
});

describe("moveApplicationToStatus", () => {
  it("moves an item to the top of its new status", () => {
    const moved = moveApplicationToStatus(
      [item("a", "wishlist"), item("b", "applied")],
      "a",
      "applied",
    );

    expect(moved[0]).toMatchObject({ id: "a", status: "applied" });
    expect(
      groupApplicationsByStatus(moved).applied.map((entry) => entry.id),
    ).toEqual(["a", "b"]);
  });

  it("returns the same list when the status does not change", () => {
    const items = [item("a", "wishlist")];

    expect(moveApplicationToStatus(items, "a", "wishlist")).toBe(items);
  });

  it("returns the same list when the item is unknown", () => {
    const items = [item("a", "wishlist")];

    expect(moveApplicationToStatus(items, "missing", "applied")).toBe(items);
  });
});
