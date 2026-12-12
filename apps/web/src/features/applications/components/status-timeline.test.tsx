import type { StatusEvent } from "@rolecoast/contracts";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { StatusTimeline } from "./status-timeline";

afterEach(cleanup);

const events: StatusEvent[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    fromStatus: null,
    toStatus: "wishlist",
    changedAt: "2026-12-11T10:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    fromStatus: "wishlist",
    toStatus: "applied",
    changedAt: "2026-12-11T10:05:00.000Z",
  },
];

it("renders each status change in order", () => {
  render(<StatusTimeline events={events} />);

  expect(screen.getByText("Added as Wishlist")).toBeDefined();
  expect(screen.getByText("Changed from Wishlist to Applied")).toBeDefined();
  expect(screen.getAllByRole("time")).toHaveLength(2);
});

it("renders an empty state", () => {
  render(<StatusTimeline events={[]} />);

  expect(screen.getByText("No status changes yet.")).toBeDefined();
});
