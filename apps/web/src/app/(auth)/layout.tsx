import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <Link
        href="/"
        className="mb-6 text-lg font-semibold tracking-tight"
      >
        rolecoast
      </Link>
      {children}
    </main>
  );
}
