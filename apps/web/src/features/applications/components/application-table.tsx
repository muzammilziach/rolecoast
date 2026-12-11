import type { ApplicationListItem } from "@rolecoast/contracts";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  applicationListHref,
  nextApplicationSort,
  type ApplicationListSearch,
} from "../search-params";
import {
  formatDate,
  formatSalary,
  PRIORITY_LABELS,
  WORK_MODE_LABELS,
} from "../status";
import { StatusBadge } from "./status-badge";

interface SortableHeadProps {
  label: string;
  column: "company" | "applied" | "updated";
  search: ApplicationListSearch;
}

function SortableHead({ label, column, search }: SortableHeadProps) {
  const active = search.sort.startsWith(`${column}_`);
  const direction = active
    ? search.sort.endsWith("_asc")
      ? "ascending"
      : "descending"
    : "none";
  const arrow = active ? (search.sort.endsWith("_asc") ? "↑" : "↓") : "";

  return (
    <TableHead aria-sort={direction}>
      <Link
        href={applicationListHref(search, {
          sort: nextApplicationSort(search.sort, column),
          page: 1,
        })}
        className="inline-flex items-center gap-1 hover:underline"
      >
        {label}
        {arrow ? <span aria-hidden="true">{arrow}</span> : null}
      </Link>
    </TableHead>
  );
}

export function ApplicationTable({
  items,
  search,
}: {
  items: ApplicationListItem[];
  search: ApplicationListSearch;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <SortableHead label="Company" column="company" search={search} />
          <TableHead>Title</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Priority</TableHead>
          <TableHead>Mode</TableHead>
          <SortableHead label="Applied" column="applied" search={search} />
          <TableHead>Location</TableHead>
          <TableHead>Salary</TableHead>
          <SortableHead label="Updated" column="updated" search={search} />
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell>
              <Link
                href={`/applications/${item.id}`}
                className="font-medium hover:underline"
              >
                {item.company}
              </Link>
            </TableCell>
            <TableCell className="max-w-64 truncate">{item.title}</TableCell>
            <TableCell>
              <StatusBadge status={item.status} />
            </TableCell>
            <TableCell>
              {item.priority ? PRIORITY_LABELS[item.priority] : "—"}
            </TableCell>
            <TableCell>
              {item.workMode ? WORK_MODE_LABELS[item.workMode] : "—"}
            </TableCell>
            <TableCell className="whitespace-nowrap tabular-nums">
              {formatDate(item.appliedAt)}
            </TableCell>
            <TableCell className="max-w-48 truncate">
              {item.location ?? "—"}
            </TableCell>
            <TableCell className="whitespace-nowrap tabular-nums">
              {formatSalary(item.salaryMin, item.salaryMax, item.currency)}
            </TableCell>
            <TableCell className="whitespace-nowrap tabular-nums">
              {formatDate(item.updatedAt)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
