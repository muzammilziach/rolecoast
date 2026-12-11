"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getBrowserApi } from "@/lib/api/browser";
import { apiErrorMessage } from "@/lib/api/errors";

export function DeleteApplicationButton({
  id,
  label,
}: {
  id: string;
  label: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    setDeleting(true);
    setError(null);

    try {
      const api = await getBrowserApi();
      await api.deleteApplication(id);
      router.push("/applications");
      router.refresh();
    } catch (caught) {
      setError(apiErrorMessage(caught));
      setDeleting(false);
    }
  }

  if (!confirming) {
    return (
      <Button
        type="button"
        variant="destructive"
        onClick={() => setConfirming(true)}
      >
        Delete
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">
        Delete “{label}”?
      </span>
      <Button
        type="button"
        variant="destructive"
        onClick={onDelete}
        disabled={deleting}
      >
        {deleting ? "Deleting…" : "Confirm delete"}
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={() => setConfirming(false)}
        disabled={deleting}
      >
        Cancel
      </Button>
      {error ? (
        <p role="alert" className="w-full text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
