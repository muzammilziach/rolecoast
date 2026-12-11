import type { Application, CreateApplication } from "@rolecoast/contracts";
import { createApplicationSchema } from "@rolecoast/contracts";
import type { z } from "zod";

export type ApplicationFormValues = z.input<typeof createApplicationSchema>;
export type ApplicationFormOutput = CreateApplication;

export function toApplicationFormValues(
  application?: Application,
): ApplicationFormValues {
  return {
    company: application?.company ?? "",
    title: application?.title ?? "",
    jobUrl: application?.jobUrl ?? null,
    jobDescription: application?.jobDescription ?? null,
    location: application?.location ?? null,
    workMode: application?.workMode ?? null,
    source: application?.source ?? null,
    status: application?.status ?? "wishlist",
    priority: application?.priority ?? "medium",
    salaryMin: application?.salaryMin ?? null,
    salaryMax: application?.salaryMax ?? null,
    currency: application?.currency ?? "EUR",
    appliedAt: application?.appliedAt ?? null,
    deadlineAt: application?.deadlineAt ?? null,
  };
}

export function emptyToNull(value: unknown): string | null {
  return value === "" || value == null ? null : String(value);
}

export function numberOrNull(value: unknown): number | null {
  return value === "" || value == null ? null : Number(value);
}

export function upperOrUndefined(value: unknown): string | undefined {
  return typeof value === "string" && value !== ""
    ? value.toUpperCase()
    : undefined;
}
