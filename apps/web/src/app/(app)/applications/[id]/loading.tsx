export default function ApplicationLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-6" aria-busy="true">
      <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
      <div className="h-64 animate-pulse rounded-lg border border-border bg-muted" />
    </div>
  );
}
