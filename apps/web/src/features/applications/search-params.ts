import {
  APPLICATION_SORTS,
  DEFAULT_APPLICATION_SORT,
  type ApplicationSort,
} from "@rolecoast/contracts";

export const DEFAULT_PAGE_SIZE = 25;

export interface ApplicationListSearch {
  page: number;
  pageSize: number;
  sort: ApplicationSort;
}

type SearchParams = Record<string, string | string[] | undefined>;

export function parseApplicationListSearchParams(
  params: SearchParams,
): ApplicationListSearch {
  const page = positiveInt(first(params.page), 1);
  const pageSize = Math.min(
    positiveInt(first(params.pageSize), DEFAULT_PAGE_SIZE),
    100,
  );
  const rawSort = first(params.sort);
  const sort = APPLICATION_SORTS.includes(rawSort as ApplicationSort)
    ? (rawSort as ApplicationSort)
    : DEFAULT_APPLICATION_SORT;

  return { page, pageSize, sort };
}

export function applicationListHref(
  search: ApplicationListSearch,
  overrides: Partial<ApplicationListSearch> = {},
): string {
  const next = { ...search, ...overrides };
  const params = new URLSearchParams();

  if (next.page > 1) params.set("page", String(next.page));
  if (next.pageSize !== DEFAULT_PAGE_SIZE) {
    params.set("pageSize", String(next.pageSize));
  }
  if (next.sort !== DEFAULT_APPLICATION_SORT) params.set("sort", next.sort);

  const query = params.toString();
  return query ? `/applications?${query}` : "/applications";
}

export function nextApplicationSort(
  current: ApplicationSort,
  column: "company" | "applied" | "updated",
): ApplicationSort {
  switch (column) {
    case "company":
      return current === "company_asc" ? "company_desc" : "company_asc";
    case "applied":
      return current === "applied_desc" ? "applied_asc" : "applied_desc";
    case "updated":
      return current === "updated_desc" ? "updated_asc" : "updated_desc";
  }
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function positiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
}
