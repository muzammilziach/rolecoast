import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cn } from "cn";
import { z } from "zod";
import { buttonVariants } from "@/components/ui/button";
import { DeleteApplicationButton } from "@/features/applications/components/delete-application-button";
import { StatusBadge } from "@/features/applications/components/status-badge";
import { StatusTimeline } from "@/features/applications/components/status-timeline";
import {
  formatDate,
  formatSalary,
  PRIORITY_LABELS,
  WORK_MODE_LABELS,
} from "@/features/applications/status";
import { getServerApi } from "@/lib/api/server";

export const instant = false;

export const metadata: Metadata = {
  title: "Application",
};

const idSchema = z.uuid();

export default async function ApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  if (!idSchema.safeParse(id).success) notFound();

  const api = await getServerApi();
  const application = await api.getApplication(id);

  if (!application) notFound();

  const timeline = await api.getApplicationTimeline(id);

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <Link
          href="/applications"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          ← Applications
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              {application.company}
            </h1>
            <p className="text-muted-foreground">{application.title}</p>
          </div>
          <StatusBadge status={application.status} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={`/applications/${application.id}/edit`}
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Edit
        </Link>
        <DeleteApplicationButton
          id={application.id}
          label={`${application.company} – ${application.title}`}
        />
      </div>

      <dl className="grid gap-x-6 gap-y-4 rounded-lg border border-border bg-card p-6 text-sm sm:grid-cols-2">
        <Field label="Priority">
          {application.priority
            ? PRIORITY_LABELS[application.priority]
            : "—"}
        </Field>
        <Field label="Work mode">
          {application.workMode
            ? WORK_MODE_LABELS[application.workMode]
            : "—"}
        </Field>
        <Field label="Location">{application.location ?? "—"}</Field>
        <Field label="Source">{application.source ?? "—"}</Field>
        <Field label="Salary">
          {formatSalary(
            application.salaryMin,
            application.salaryMax,
            application.currency,
          )}
        </Field>
        <Field label="Job link">
          {application.jobUrl ? (
            <a
              href={application.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all underline-offset-4 hover:underline"
            >
              {application.jobUrl}
            </a>
          ) : (
            "—"
          )}
        </Field>
        <Field label="Applied on">{formatDate(application.appliedAt)}</Field>
        <Field label="Deadline">{formatDate(application.deadlineAt)}</Field>
        <Field label="Created">{formatDate(application.createdAt)}</Field>
        <Field label="Updated">{formatDate(application.updatedAt)}</Field>
      </dl>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">Timeline</h2>
        <StatusTimeline events={timeline.items} />
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-semibold tracking-tight">
          Job description
        </h2>
        {application.jobDescription ? (
          <p className="max-w-prose whitespace-pre-wrap text-sm leading-6">
            {application.jobDescription}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            No description saved.
          </p>
        )}
      </div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-0.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
