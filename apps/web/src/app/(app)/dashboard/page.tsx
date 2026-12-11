import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="max-w-prose text-sm text-muted-foreground">
        Your application tracker is ready. Applications, the board and the
        timeline arrive in the next phase.
      </p>
    </section>
  );
}
