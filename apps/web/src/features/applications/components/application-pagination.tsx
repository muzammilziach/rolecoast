import Link from "next/link";
import { cn } from "cn";
import {
  applicationListHref,
  type ApplicationListSearch,
} from "../search-params";

const PAGE_SIZES = [25, 50, 100];

export function ApplicationPagination({
  search,
  total,
}: {
  search: ApplicationListSearch;
  total: number;
}) {
  const totalPages = Math.max(1, Math.ceil(total / search.pageSize));
  const from = total === 0 ? 0 : (search.page - 1) * search.pageSize + 1;
  const to = Math.min(search.page * search.pageSize, total);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground">
        Showing {from}–{to} of {total}
      </p>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        {PAGE_SIZES.map((size) => (
          <Link
            key={size}
            href={applicationListHref(search, { pageSize: size, page: 1 })}
            aria-label={`${size} per page`}
            className={cn(
              "rounded-md border border-border px-2 py-1",
              search.pageSize === size
                ? "bg-muted font-medium"
                : "hover:bg-muted",
            )}
          >
            {size}
          </Link>
        ))}

        <span className="mx-1 text-muted-foreground">Page {search.page} of {totalPages}</span>

        {search.page <= 1 ? (
          <span className="rounded-md border border-border px-2 py-1 text-muted-foreground opacity-50">
            Previous
          </span>
        ) : (
          <Link
            href={applicationListHref(search, { page: search.page - 1 })}
            className="rounded-md border border-border px-2 py-1 hover:bg-muted"
          >
            Previous
          </Link>
        )}

        {search.page >= totalPages ? (
          <span className="rounded-md border border-border px-2 py-1 text-muted-foreground opacity-50">
            Next
          </span>
        ) : (
          <Link
            href={applicationListHref(search, { page: search.page + 1 })}
            className="rounded-md border border-border px-2 py-1 hover:bg-muted"
          >
            Next
          </Link>
        )}
      </div>
    </div>
  );
}
