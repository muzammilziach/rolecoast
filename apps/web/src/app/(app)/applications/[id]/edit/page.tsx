import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import { ApplicationForm } from "@/features/applications/components/application-form";
import { getServerApi } from "@/lib/api/server";

export const instant = false;

export const metadata: Metadata = {
  title: "Edit application",
};

const idSchema = z.uuid();

export default async function EditApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  if (!idSchema.safeParse(id).success) notFound();

  const api = await getServerApi();
  const application = await api.getApplication(id);

  if (!application) notFound();

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        Edit application
      </h1>
      <ApplicationForm mode="edit" application={application} />
    </section>
  );
}
