export default function BoardLoading() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-64 w-64 shrink-0 animate-pulse rounded-lg border border-border bg-muted"
          />
        ))}
      </div>
    </div>
  );
}
