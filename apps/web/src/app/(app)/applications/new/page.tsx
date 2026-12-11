import type { Metadata } from "next";
import { ApplicationForm } from "@/features/applications/components/application-form";

export const metadata: Metadata = {
  title: "Add application",
};

export default function NewApplicationPage() {
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        Add application
      </h1>
      <ApplicationForm mode="create" />
    </section>
  );
}
