"use client";

import { Button } from "@/components/ui/button";

export default function ApplicationError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-3 rounded-lg border border-destructive/40 bg-destructive/10 p-6">
      <h1 className="text-lg font-semibold">Application could not load.</h1>
      <p className="text-sm text-muted-foreground">
        Try again. If it keeps happening, check that the API is running.
      </p>
      <Button type="button" variant="outline" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
