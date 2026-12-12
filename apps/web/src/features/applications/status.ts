import type {
  ApplicationStatus,
  Priority,
  WorkMode,
} from "@rolecoast/contracts";

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  wishlist: "Wishlist",
  applied: "Applied",
  in_progress: "In progress",
  assessment: "Assessment",
  first_interview: "1st interview",
  second_interview: "2nd interview",
  last_interview: "Last interview",
  offer: "Offer",
  selected: "Selected",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
  no_response: "No response",
};

export const STATUS_BADGE_CLASSES: Record<ApplicationStatus, string> = {
  wishlist:
    "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200",
  withdrawn:
    "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200",
  no_response:
    "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200",
  applied:
    "border-blue-300 bg-blue-100 text-blue-700 dark:border-blue-700 dark:bg-blue-950 dark:text-blue-200",
  in_progress:
    "border-blue-300 bg-blue-100 text-blue-700 dark:border-blue-700 dark:bg-blue-950 dark:text-blue-200",
  assessment:
    "border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200",
  first_interview:
    "border-violet-300 bg-violet-100 text-violet-700 dark:border-violet-700 dark:bg-violet-950 dark:text-violet-200",
  second_interview:
    "border-violet-300 bg-violet-100 text-violet-700 dark:border-violet-700 dark:bg-violet-950 dark:text-violet-200",
  last_interview:
    "border-violet-300 bg-violet-100 text-violet-700 dark:border-violet-700 dark:bg-violet-950 dark:text-violet-200",
  offer:
    "border-emerald-300 bg-emerald-100 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-200",
  selected:
    "border-emerald-300 bg-emerald-100 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-200",
  rejected:
    "border-rose-300 bg-rose-100 text-rose-700 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-200",
};

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  onsite: "On-site",
  hybrid: "Hybrid",
  remote: "Remote",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

export function formatDate(value: string | null): string {
  if (!value) return "—";

  const date = new Date(
    value.length === 10 ? `${value}T00:00:00Z` : value,
  );

  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : dateTimeFormatter.format(date);
}

export function formatSalary(
  min: number | null,
  max: number | null,
  currency: string,
): string {
  if (min == null && max == null) return "—";

  const amount = (value: number) => value.toLocaleString("en-US");

  if (min != null && max != null) {
    return `${currency} ${amount(min)}–${amount(max)}`;
  }

  return `${currency} ${amount((min ?? max) as number)}`;
}
