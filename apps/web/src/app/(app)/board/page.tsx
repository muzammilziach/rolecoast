import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Board } from "@/features/applications/components/board";
import { getServerApi } from "@/lib/api/server";

export const instant = false;

export const metadata: Metadata = {
  title: "Board",
};

export default async function BoardPage() {
  await connection();
  const api = await getServerApi();
  const board = await api.listBoardApplications();

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Board</h1>
          <p className="text-sm text-muted-foreground">
            {board.total}{" "}
            {board.total === 1 ? "application" : "applications"} tracked.
          </p>
        </div>
        <Link href="/applications/new" className={buttonVariants()}>
          Add application
        </Link>
      </div>

      {board.items.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <p className="font-medium">No applications yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add a role to see it move across the board.
          </p>
          <Link
            href="/applications/new"
            className={cn(buttonVariants(), "mt-4")}
          >
            Add application
          </Link>
        </div>
      ) : (
        <>
          {board.truncated ? (
            <p
              role="status"
              className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground"
            >
              Showing the first {board.items.length} applications;{" "}
              {board.total - board.items.length} more are not displayed.
            </p>
          ) : null}
          <Board initialItems={board.items} />
        </>
      )}
    </section>
  );
}
