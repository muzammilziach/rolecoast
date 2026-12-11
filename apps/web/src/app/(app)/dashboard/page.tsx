import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="max-w-prose text-sm text-muted-foreground">
        Your application tracker is ready.{" "}
        <Link
          href="/applications"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Open applications
        </Link>{" "}
        to add your first role.
      </p>
    </section>
  );
}
