import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { ApplicationPagination } from "@/features/applications/components/application-pagination";
import { ApplicationTable } from "@/features/applications/components/application-table";
import {
  applicationListHref,
  parseApplicationListSearchParams,
} from "@/features/applications/search-params";
import { getServerApi } from "@/lib/api/server";

export const instant = false;

export const metadata: Metadata = {
  title: "Applications",
};

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const params = await searchParams;
  const search = parseApplicationListSearchParams(params);
  const api = await getServerApi();
  const applications = await api.listApplications(search);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Applications
          </h1>
          <p className="text-sm text-muted-foreground">
            {applications.total}{" "}
            {applications.total === 1 ? "application" : "applications"}{" "}
            tracked.
          </p>
        </div>
        <Link href="/applications/new" className={buttonVariants()}>
          Add application
        </Link>
      </div>

      {applications.total === 0 ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <p className="font-medium">No applications yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add the first role you are tracking.
          </p>
          <Link
            href="/applications/new"
            className={cn(buttonVariants(), "mt-4")}
          >
            Add application
          </Link>
        </div>
      ) : applications.items.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-sm">
          <p className="font-medium">No applications on this page.</p>
          <Link
            href={applicationListHref(search, { page: 1 })}
            className="mt-2 inline-block underline-offset-4 hover:underline"
          >
            Go to the first page
          </Link>
        </div>
      ) : (
        <>
          <ApplicationTable items={applications.items} search={search} />
          <ApplicationPagination
            search={search}
            total={applications.total}
          />
        </>
      )}
    </section>
  );
}
