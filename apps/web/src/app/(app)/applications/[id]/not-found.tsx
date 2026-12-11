import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function ApplicationNotFound() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">
        Application not found
      </h1>
      <p className="text-sm text-muted-foreground">
        It may have been deleted, or it belongs to another account.
      </p>
      <Link href="/applications" className={buttonVariants()}>
        Back to applications
      </Link>
    </div>
  );
}
